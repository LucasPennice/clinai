import type { ApplySummaryCorrectionsRequest, ConfirmSummaryRequest } from '@clinai/api';
import { BaseError, MAX_SUMMARY_CORRECTION_BATCHES } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AppErrorCode,
  type PatientSummaryDto,
  type PreConsultation,
  UserRole
} from '@clinai/domain';
import { tryCatchSync } from '@clinai/utils';
import { runInTransaction } from '@backend/infra/db.ts';
import type { Actor } from '@backend/infra/identity/types.ts';
import { enqueue, QueueName } from '@backend/infra/queue.ts';
import { type AuditAction, auditService } from '@backend/modules/audit/index.ts';
import {
  preConsultationChecker,
  preConsultationService
} from '@backend/modules/preConsultation/index.ts';
import { studyService } from '@backend/modules/study/index.ts';
import { summaryService } from '@backend/modules/summary/index.ts';

const recordAudit = (actor: Actor, preConsultationId: PreConsultation['id'], action: AuditAction) =>
  auditService.record({
    userId: actor.user.id,
    entityType: 'pre_consultation',
    entityId: preConsultationId,
    action,
    ...actor.origin
  });

const loadOwnPreConsultationOrThrow = async (
  actor: Actor,
  preConsultationId: PreConsultation['id']
) => {
  const patientId = actor.user.role === UserRole.Patient ? actor.patientId : null;

  if (!patientId) {
    await recordAudit(actor, preConsultationId, 'summary_denied');
    throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);
  }

  const target = preConsultationChecker.checkFoundOrThrow(
    await preConsultationService.findConversationTarget(preConsultationId)
  );
  const [, denied] = tryCatchSync(() =>
    preConsultationChecker.checkPatientOwnsOrThrow(patientId, target)
  );

  if (denied) {
    await recordAudit(actor, preConsultationId, 'summary_denied');
    throw denied;
  }

  return target;
};

const buildPatientSummary = async (
  preConsultationId: PreConsultation['id']
): Promise<PatientSummaryDto> => {
  const [summary, preConsultation, attachedStudies] = await Promise.all([
    summaryService.findPatientView(preConsultationId),
    preConsultationService.findPatientViewById(preConsultationId),
    studyService.listForPatient(preConsultationId)
  ]);

  if (!summary || !preConsultation) {
    throw new BaseError(HttpStatus.NotFound, AppErrorCode.NOT_FOUND);
  }

  return {
    preConsultationId,
    status: summary.status,
    versionNumber: summary.version?.number ?? null,
    plainLanguageContent: summary.version?.plainLanguageContent ?? null,
    attachedStudies,
    corrections: summary.corrections.map((correction) => ({
      id: correction.id,
      section: correction.section,
      text: correction.text,
      isIncorporated: correction.incorporatedInVersion !== null
    })),
    remainingCorrections: Math.max(0, MAX_SUMMARY_CORRECTION_BATCHES - summary.correctionBatches),
    doctorName: preConsultation.doctorName,
    confirmedAt: summary.confirmedByPatientAt?.toISOString() ?? null,
    isClosed: preConsultation.isClosed
  };
};

export const getPatientSummary = async (
  actor: Actor,
  preConsultationId: PreConsultation['id']
): Promise<PatientSummaryDto> => {
  await loadOwnPreConsultationOrThrow(actor, preConsultationId);

  const summary = await buildPatientSummary(preConsultationId);

  await recordAudit(actor, preConsultationId, 'summary_read');

  return summary;
};

export const applySummaryCorrections = async (
  actor: Actor,
  preConsultationId: PreConsultation['id'],
  request: ApplySummaryCorrectionsRequest
): Promise<PatientSummaryDto> => {
  preConsultationChecker.checkOpenOrThrow(
    await loadOwnPreConsultationOrThrow(actor, preConsultationId)
  );

  const { isNewBatch } = await runInTransaction((transaction) =>
    summaryService.applyCorrections(
      {
        preConsultationId,
        batchRequestId: request.clientRequestId,
        corrections: request.corrections
      },
      transaction
    )
  );

  if (isNewBatch) {
    await enqueue(
      QueueName.ClinicalSummary,
      { preConsultationId },
      `${QueueName.ClinicalSummary}-${preConsultationId}-${request.clientRequestId}`
    );
    await recordAudit(actor, preConsultationId, 'summary_corrections_applied');
  }

  return buildPatientSummary(preConsultationId);
};

export const confirmSummary = async (
  actor: Actor,
  preConsultationId: PreConsultation['id'],
  request: ConfirmSummaryRequest
): Promise<PatientSummaryDto> => {
  preConsultationChecker.checkOpenOrThrow(
    await loadOwnPreConsultationOrThrow(actor, preConsultationId)
  );

  const { isNewConfirmation } = await runInTransaction(async (transaction) => {
    const confirmation = await summaryService.confirm(
      { preConsultationId, clientRequestId: request.clientRequestId },
      transaction
    );

    if (confirmation.isNewConfirmation) {
      await preConsultationService.complete(preConsultationId, transaction);
    }

    return confirmation;
  });

  if (isNewConfirmation) await recordAudit(actor, preConsultationId, 'summary_confirmed');

  return buildPatientSummary(preConsultationId);
};

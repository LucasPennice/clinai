import { BaseError, MAX_SUMMARY_CORRECTION_BATCHES } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AppErrorCode,
  type PatientSummaryDto,
  type PreConsultation,
  UserRole
} from '@clinai/domain';
import { tryCatchSync } from '@clinai/utils';
import type { Actor } from '@backend/infra/identity/types.ts';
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

const checkOwnPreConsultationOrThrow = async (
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
};

export const getPatientSummary = async (
  actor: Actor,
  preConsultationId: PreConsultation['id']
): Promise<PatientSummaryDto> => {
  await checkOwnPreConsultationOrThrow(actor, preConsultationId);

  const [summary, preConsultation, attachedStudies] = await Promise.all([
    summaryService.findPatientView(preConsultationId),
    preConsultationService.findPatientViewById(preConsultationId),
    studyService.listForPatient(preConsultationId)
  ]);

  if (!summary || !preConsultation) {
    throw new BaseError(HttpStatus.NotFound, AppErrorCode.NOT_FOUND);
  }

  await recordAudit(actor, preConsultationId, 'summary_read');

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

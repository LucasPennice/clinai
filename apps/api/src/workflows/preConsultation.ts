import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AppErrorCode,
  type Patient,
  type PatientPreConsultationDto,
  type PreConsultation,
  UserRole
} from '@clinai/domain';
import { tryCatchSync } from '@clinai/utils';
import { now } from '@backend/infra/clock.ts';
import { runInTransaction, type Transaction } from '@backend/infra/db.ts';
import type { Actor } from '@backend/infra/identity/types.ts';
import { anamnesisChecker, anamnesisService } from '@backend/modules/anamnesis/index.ts';
import { auditService } from '@backend/modules/audit/index.ts';
import {
  preConsultationChecker,
  preConsultationService
} from '@backend/modules/preConsultation/index.ts';

interface ConsentRequest {
  accepted: boolean;
  clientRequestId: string;
  textVersion: string | null;
}

const patientIdOf = (actor: Actor): Patient['id'] | null =>
  actor.user.role === UserRole.Patient ? actor.patientId : null;

const forbidden = () => new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);

export const listMyPreConsultations = async (
  actor: Actor
): Promise<PatientPreConsultationDto[]> => {
  const audit = {
    userId: actor.user.id,
    entityType: 'pre_consultation',
    entityId: null,
    ...actor.origin
  };
  const patientId = patientIdOf(actor);

  if (!patientId) {
    await auditService.record({ ...audit, action: 'pre_consultation_list_denied' });
    throw forbidden();
  }

  const preConsultations = await preConsultationService.listUpcomingForPatient(patientId);

  await auditService.record({ ...audit, action: 'pre_consultation_list_read' });

  return preConsultations;
};

const startConversation = async (
  preConsultationId: PreConsultation['id'],
  questionTreeId: string | null,
  transaction: Transaction
) => {
  const started =
    questionTreeId !== null &&
    (await anamnesisService.askInitialQuestion(preConsultationId, questionTreeId, transaction));

  anamnesisChecker.checkConversationStartedOrThrow(started);
};

const recordConsentDecision = (
  preConsultationId: PreConsultation['id'],
  specialtyId: string,
  request: ConsentRequest
) =>
  runInTransaction(async (transaction) => {
    const decided = preConsultationChecker.checkDecidedOrThrow(
      await preConsultationService.decideConsent(
        {
          preConsultationId,
          specialtyId,
          accepted: request.accepted,
          requestId: request.clientRequestId,
          textVersion: request.textVersion,
          decidedAt: now()
        },
        transaction
      )
    );

    if (request.accepted) {
      await startConversation(preConsultationId, decided.questionTreeId, transaction);
    }
  });

const decideAiConsent = async (
  actor: Actor,
  preConsultationId: PreConsultation['id'],
  request: ConsentRequest
): Promise<PatientPreConsultationDto> => {
  const audit = {
    userId: actor.user.id,
    entityType: 'pre_consultation',
    entityId: preConsultationId,
    ...actor.origin
  };
  const patientId = patientIdOf(actor);

  if (!patientId) {
    await auditService.record({ ...audit, action: 'ai_consent_denied' });
    throw forbidden();
  }

  const target = preConsultationChecker.checkFoundOrThrow(
    await preConsultationService.findConsentTarget(preConsultationId)
  );

  const [, denied] = tryCatchSync(() =>
    preConsultationChecker.checkPatientOwnsOrThrow(patientId, target)
  );

  if (denied) {
    await auditService.record({ ...audit, action: 'ai_consent_denied' });
    throw denied;
  }

  if (!preConsultationChecker.isSameConsentRequest(target, request.clientRequestId)) {
    preConsultationChecker.checkConsentCanBeDecidedOrThrow(target);
    await recordConsentDecision(preConsultationId, target.specialtyId, request);
    await auditService.record({
      ...audit,
      action: request.accepted ? 'ai_consent_accepted' : 'ai_consent_rejected'
    });
  }

  return preConsultationChecker.checkFoundOrThrow(
    await preConsultationService.findPatientViewById(preConsultationId)
  );
};

export const acceptAiConsent = (
  actor: Actor,
  preConsultationId: PreConsultation['id'],
  request: { clientRequestId: string; textVersion: string }
) => decideAiConsent(actor, preConsultationId, { ...request, accepted: true });

export const rejectAiConsent = (
  actor: Actor,
  preConsultationId: PreConsultation['id'],
  request: { clientRequestId: string }
) => decideAiConsent(actor, preConsultationId, { ...request, accepted: false, textVersion: null });

import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, type Patient } from '@clinai/domain';
import type { ConsentTarget, ConversationTarget } from './types.ts';

const checkFoundOrThrow = <T>(found: T | null): T => {
  if (!found) throw new BaseError(HttpStatus.NotFound, AppErrorCode.NOT_FOUND);

  return found;
};

const checkPatientOwnsOrThrow = (
  patientId: Patient['id'],
  target: ConsentTarget | ConversationTarget
) => {
  if (target.patientId !== patientId) {
    throw new BaseError(HttpStatus.Forbidden, AppErrorCode.PRE_CONSULTATION_NOT_OWNED);
  }
};

const isSameConsentRequest = (target: ConsentTarget, requestId: string) =>
  target.aiConsentRequestId === requestId;

const checkConsentCanBeDecidedOrThrow = (target: ConsentTarget) => {
  if (target.isClosed) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.PRE_CONSULTATION_CLOSED);
  }

  if (!target.isEnabled) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.PRE_CONSULTATION_NOT_ENABLED);
  }

  if (target.aiConsentDecidedAt) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.AI_CONSENT_ALREADY_DECIDED);
  }
};

const checkDecidedOrThrow = <T>(decided: T | null): T => {
  if (!decided) throw new BaseError(HttpStatus.Conflict, AppErrorCode.AI_CONSENT_ALREADY_DECIDED);

  return decided;
};

const checkOpenOrThrow = (target: ConversationTarget) => {
  if (target.isClosed) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.PRE_CONSULTATION_CLOSED);
  }
};

const checkConversationStartedOrThrow = (target: ConversationTarget) => {
  if (!target.aiConsentAccepted || !target.questionTreeId) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.AI_CONSENT_REQUIRED);
  }

  return { ...target, questionTreeId: target.questionTreeId };
};

export const preConsultationChecker = {
  checkOpenOrThrow,
  checkConversationStartedOrThrow,
  checkFoundOrThrow,
  checkPatientOwnsOrThrow,
  isSameConsentRequest,
  checkConsentCanBeDecidedOrThrow,
  checkDecidedOrThrow
};

import type { AnamnesisAnswerRequest } from '@clinai/api';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  type AnamnesisConversationDto,
  AppErrorCode,
  type PreConsultation,
  UserRole
} from '@clinai/domain';
import { tryCatchSync } from '@clinai/utils';
import { runInTransaction } from '@backend/infra/db.ts';
import type { Actor } from '@backend/infra/identity/types.ts';
import { enqueue, QueueName } from '@backend/infra/queue.ts';
import { anamnesisService, type ConversationContext } from '@backend/modules/anamnesis/index.ts';
import { auditService } from '@backend/modules/audit/index.ts';
import {
  preConsultationChecker,
  preConsultationService
} from '@backend/modules/preConsultation/index.ts';

const auditFor = (actor: Actor, preConsultationId: PreConsultation['id']) => ({
  userId: actor.user.id,
  entityType: 'pre_consultation',
  entityId: preConsultationId,
  ...actor.origin
});

const loadOwnConversationOrThrow = async (
  actor: Actor,
  preConsultationId: PreConsultation['id']
): Promise<ConversationContext> => {
  const audit = auditFor(actor, preConsultationId);
  const patientId = actor.user.role === UserRole.Patient ? actor.patientId : null;

  if (!patientId) {
    await auditService.record({ ...audit, action: 'anamnesis_denied' });
    throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);
  }

  const target = preConsultationChecker.checkFoundOrThrow(
    await preConsultationService.findConversationTarget(preConsultationId)
  );
  const [, denied] = tryCatchSync(() =>
    preConsultationChecker.checkPatientOwnsOrThrow(patientId, target)
  );

  if (denied) {
    await auditService.record({ ...audit, action: 'anamnesis_denied' });
    throw denied;
  }

  const started = preConsultationChecker.checkConversationStartedOrThrow(target);

  return {
    preConsultationId,
    questionTreeId: started.questionTreeId,
    isUrgent: started.isUrgent,
    isClosed: started.isClosed
  };
};

export const getConversation = async (
  actor: Actor,
  preConsultationId: PreConsultation['id']
): Promise<AnamnesisConversationDto> => {
  const context = await loadOwnConversationOrThrow(actor, preConsultationId);
  const conversation = await anamnesisService.getConversation(context);

  await auditService.record({
    ...auditFor(actor, preConsultationId),
    action: 'anamnesis_conversation_read'
  });

  return conversation;
};

export const answerConversation = async (
  actor: Actor,
  preConsultationId: PreConsultation['id'],
  request: AnamnesisAnswerRequest
): Promise<AnamnesisConversationDto> => {
  const context = await loadOwnConversationOrThrow(actor, preConsultationId);

  const recorded = await runInTransaction(async (transaction) => {
    const result = await anamnesisService.recordAnswer(context, request, transaction);

    if (result.becameUrgent) {
      await preConsultationService.markUrgentFromTree(preConsultationId, transaction);
    }

    return result;
  });

  await auditService.record({
    ...auditFor(actor, preConsultationId),
    action: 'anamnesis_answer_recorded'
  });

  if (recorded.isFinished) {
    await enqueue(
      QueueName.ClinicalSummary,
      { preConsultationId },
      `${QueueName.ClinicalSummary}-${preConsultationId}`
    );
  }

  return anamnesisService.getConversation({
    ...context,
    isUrgent: context.isUrgent || recorded.becameUrgent
  });
};

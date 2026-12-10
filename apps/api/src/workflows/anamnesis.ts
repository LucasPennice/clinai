import type { AnamnesisAnswerRequest, PendingFollowUpActionRequest } from '@clinai/api';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AiUsageSource,
  type AnamnesisConversationDto,
  AppErrorCode,
  type Patient,
  type PreConsultation,
  UrgencySource,
  UserRole
} from '@clinai/domain';
import { tryCatch, tryCatchSync } from '@clinai/utils';
import { runInTransaction } from '@backend/infra/db.ts';
import type { Actor } from '@backend/infra/identity/types.ts';
import { enqueue, QueueName } from '@backend/infra/queue.ts';
import { aiEgressService } from '@backend/modules/aiEgress/index.ts';
import { anamnesisService, type ConversationContext } from '@backend/modules/anamnesis/index.ts';
import { type AuditAction, auditService } from '@backend/modules/audit/index.ts';
import { patientService } from '@backend/modules/patient/index.ts';
import { summaryService } from '@backend/modules/summary/index.ts';
import {
  preConsultationChecker,
  preConsultationService
} from '@backend/modules/preConsultation/index.ts';

interface OwnConversation {
  context: ConversationContext;
  patientId: Patient['id'];
}

const auditFor = (actor: Actor, preConsultationId: PreConsultation['id']) => ({
  userId: actor.user.id,
  entityType: 'pre_consultation',
  entityId: preConsultationId,
  ...actor.origin
});

const recordAudit = (actor: Actor, preConsultationId: PreConsultation['id'], action: AuditAction) =>
  auditService.record({ ...auditFor(actor, preConsultationId), action });

const loadOwnConversationOrThrow = async (
  actor: Actor,
  preConsultationId: PreConsultation['id']
): Promise<OwnConversation> => {
  const patientId = actor.user.role === UserRole.Patient ? actor.patientId : null;

  if (!patientId) {
    await recordAudit(actor, preConsultationId, 'anamnesis_denied');
    throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);
  }

  const target = preConsultationChecker.checkFoundOrThrow(
    await preConsultationService.findConversationTarget(preConsultationId)
  );
  const [, denied] = tryCatchSync(() =>
    preConsultationChecker.checkPatientOwnsOrThrow(patientId, target)
  );

  if (denied) {
    await recordAudit(actor, preConsultationId, 'anamnesis_denied');
    throw denied;
  }

  const started = preConsultationChecker.checkConversationStartedOrThrow(target);

  return {
    patientId,
    context: {
      preConsultationId,
      questionTreeId: started.questionTreeId,
      isUrgent: started.isUrgent,
      isClosed: started.isClosed
    }
  };
};

const patientIdentityOrThrow = async (patientId: Patient['id']) => {
  const identity = await patientService.findIdentity(patientId);

  if (!identity) throw new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR);

  return identity;
};

const generateFollowUp = async (
  own: OwnConversation,
  followUpId: string
): Promise<ConversationContext> => {
  const { context, patientId } = own;
  const request = await anamnesisService.buildFollowUpRequest(context, followUpId);
  const [output, failure] = await tryCatch(
    aiEgressService.generateStructured({
      ...request,
      source: AiUsageSource.FollowUpQuestion,
      preConsultationId: context.preConsultationId,
      subject: await patientIdentityOrThrow(patientId)
    })
  );

  if (failure) {
    await anamnesisService.failFollowUp(followUpId);

    return context;
  }

  const completed = await runInTransaction(async (transaction) => {
    const result = await anamnesisService.completeFollowUp(
      context,
      followUpId,
      output,
      transaction
    );

    if (result.becameUrgent) {
      await preConsultationService.markUrgent(
        context.preConsultationId,
        UrgencySource.Ai,
        transaction
      );
    }

    return result;
  });

  return { ...context, isUrgent: context.isUrgent || completed.becameUrgent };
};

const queueSummaryWhenFinished = async (
  isFinished: boolean,
  preConsultationId: PreConsultation['id']
) => {
  if (!isFinished) return;

  await enqueue(
    QueueName.ClinicalSummary,
    { preConsultationId },
    `${QueueName.ClinicalSummary}-${preConsultationId}`
  );
};

export const getConversation = async (
  actor: Actor,
  preConsultationId: PreConsultation['id']
): Promise<AnamnesisConversationDto> => {
  const { context } = await loadOwnConversationOrThrow(actor, preConsultationId);
  const conversation = await anamnesisService.getConversation(context);

  await recordAudit(actor, preConsultationId, 'anamnesis_conversation_read');

  return conversation;
};

export const answerConversation = async (
  actor: Actor,
  preConsultationId: PreConsultation['id'],
  request: AnamnesisAnswerRequest
): Promise<AnamnesisConversationDto> => {
  const own = await loadOwnConversationOrThrow(actor, preConsultationId);

  const recorded = await runInTransaction(async (transaction) => {
    const result = await anamnesisService.recordAnswer(own.context, request, transaction);

    if (result.becameUrgent) {
      await preConsultationService.markUrgent(preConsultationId, UrgencySource.Tree, transaction);
    }

    if (result.isFinished) await summaryService.startGeneration(preConsultationId, transaction);

    return result;
  });

  await recordAudit(actor, preConsultationId, 'anamnesis_answer_recorded');

  const answered = {
    ...own,
    context: { ...own.context, isUrgent: own.context.isUrgent || recorded.becameUrgent }
  };
  const context = recorded.followUpId
    ? await generateFollowUp(answered, recorded.followUpId)
    : answered.context;

  await queueSummaryWhenFinished(recorded.isFinished, preConsultationId);

  return anamnesisService.getConversation(context);
};

export const retryFollowUp = async (
  actor: Actor,
  preConsultationId: PreConsultation['id'],
  request: PendingFollowUpActionRequest
): Promise<AnamnesisConversationDto> => {
  const own = await loadOwnConversationOrThrow(actor, preConsultationId);
  const { followUpId } = await anamnesisService.claimFollowUpRetry(
    own.context,
    request.clientRequestId
  );

  await recordAudit(actor, preConsultationId, 'anamnesis_follow_up_retried');

  const context = followUpId ? await generateFollowUp(own, followUpId) : own.context;

  return anamnesisService.getConversation(context);
};

export const skipFollowUp = async (
  actor: Actor,
  preConsultationId: PreConsultation['id'],
  request: PendingFollowUpActionRequest
): Promise<AnamnesisConversationDto> => {
  const { context } = await loadOwnConversationOrThrow(actor, preConsultationId);
  const skipped = await runInTransaction(async (transaction) => {
    const result = await anamnesisService.skipFollowUp(
      context,
      request.clientRequestId,
      transaction
    );

    if (result.isFinished) await summaryService.startGeneration(preConsultationId, transaction);

    return result;
  });

  await recordAudit(actor, preConsultationId, 'anamnesis_follow_up_skipped');
  await queueSummaryWhenFinished(skipped.isFinished, preConsultationId);

  return anamnesisService.getConversation(context);
};

import { useAnswerConversation } from '@mobile/data/api/preConsultations/useAnswerConversation';
import { refreshConversation } from '@mobile/data/api/preConsultations/refreshConversation';
import { useRetryFollowUp } from '@mobile/data/api/preConsultations/useRetryFollowUp';
import { useSkipFollowUp } from '@mobile/data/api/preConsultations/useSkipFollowUp';
import { createClientRequestId } from '@mobile/data/device/createClientRequestId';
import { getErrorMessage } from '@mobile/data/domain/errors/getErrorMessage';
import type { AnswerDraft } from '@mobile/features/PatientConversation/_Types/AnswerDraft';
import type { UseConversationActionsParams } from '@mobile/features/PatientConversation/_Types/UseConversationActionsParams';

export function useConversationActions(params: UseConversationActionsParams) {
  const { preConsultationId } = params;
  const answerConversation = useAnswerConversation();
  const retryFollowUp = useRetryFollowUp();
  const skipFollowUp = useSkipFollowUp();

  const clearFailures = () => {
    answerConversation.reset();
    retryFollowUp.reset();
    skipFollowUp.reset();
  };

  const refreshAfterFailure = () => {
    void refreshConversation(preConsultationId);
  };

  const answer = (draft: AnswerDraft) => {
    clearFailures();
    answerConversation
      .exec({ preConsultationId, request: { ...draft, clientMessageId: createClientRequestId() } })
      .catch(refreshAfterFailure);
  };

  const retry = () => {
    clearFailures();
    retryFollowUp
      .exec({ preConsultationId, request: { clientRequestId: createClientRequestId() } })
      .catch(refreshAfterFailure);
  };

  const skip = () => {
    clearFailures();
    skipFollowUp
      .exec({ preConsultationId, request: { clientRequestId: createClientRequestId() } })
      .catch(refreshAfterFailure);
  };

  const failure = answerConversation.error ?? retryFollowUp.error ?? skipFollowUp.error;

  return {
    answer,
    retry,
    skip,
    isAnswering: answerConversation.isPending || retryFollowUp.isPending,
    isPending: answerConversation.isPending || retryFollowUp.isPending || skipFollowUp.isPending,
    errorMessage: failure ? getErrorMessage(failure) : undefined
  };
}

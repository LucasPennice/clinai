import type {
  AcceptAiConsentRequest,
  AnamnesisAnswerRequest,
  PendingFollowUpActionRequest,
  RejectAiConsentRequest
} from '@clinai/api';
import type { PreConsultation } from '@clinai/domain';

export interface AcceptAiConsentVariables {
  preConsultationId: PreConsultation['id'];
  request: AcceptAiConsentRequest;
}

export interface RejectAiConsentVariables {
  preConsultationId: PreConsultation['id'];
  request: RejectAiConsentRequest;
}

export interface AnswerConversationVariables {
  preConsultationId: PreConsultation['id'];
  request: AnamnesisAnswerRequest;
}

export interface FollowUpActionVariables {
  preConsultationId: PreConsultation['id'];
  request: PendingFollowUpActionRequest;
}

import type {
  AcceptAiConsentRequest,
  AnamnesisAnswerRequest,
  ApplySummaryCorrectionsRequest,
  ConfirmSummaryRequest,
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

export interface ApplySummaryCorrectionsVariables {
  preConsultationId: PreConsultation['id'];
  request: ApplySummaryCorrectionsRequest;
}

export interface ConfirmSummaryVariables {
  preConsultationId: PreConsultation['id'];
  request: ConfirmSummaryRequest;
}

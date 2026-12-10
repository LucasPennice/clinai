import type { AcceptAiConsentRequest, RejectAiConsentRequest } from '@clinai/api';
import type { PreConsultation } from '@clinai/domain';

export interface AcceptAiConsentVariables {
  preConsultationId: PreConsultation['id'];
  request: AcceptAiConsentRequest;
}

export interface RejectAiConsentVariables {
  preConsultationId: PreConsultation['id'];
  request: RejectAiConsentRequest;
}

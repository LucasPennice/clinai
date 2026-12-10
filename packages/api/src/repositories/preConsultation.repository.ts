import type {
  AnamnesisConversationDto,
  PatientPreConsultationDto,
  PreConsultation
} from '@clinai/domain';
import { endpoints } from '@clinai/config';

import type { HttpService } from '../http/types.ts';
import type {
  AcceptAiConsentRequest,
  AnamnesisAnswerRequest,
  PendingFollowUpActionRequest,
  RejectAiConsentRequest
} from '../schemas/preConsultation.schemas.ts';

type PreConsultationId = PreConsultation['id'];

export const createPreConsultationRepository = (http: HttpService) => ({
  listMine: () => http.get<PatientPreConsultationDto[]>(endpoints.preConsultations.me),

  acceptAiConsent: (preConsultationId: PreConsultationId, data: AcceptAiConsentRequest) =>
    http.post<PatientPreConsultationDto>(
      endpoints.preConsultations.acceptConsent(preConsultationId),
      data
    ),

  rejectAiConsent: (preConsultationId: PreConsultationId, data: RejectAiConsentRequest) =>
    http.post<PatientPreConsultationDto>(
      endpoints.preConsultations.rejectConsent(preConsultationId),
      data
    ),

  getConversation: (preConsultationId: PreConsultationId) =>
    http.get<AnamnesisConversationDto>(endpoints.preConsultations.conversation(preConsultationId)),

  answer: (preConsultationId: PreConsultationId, data: AnamnesisAnswerRequest) =>
    http.post<AnamnesisConversationDto>(endpoints.preConsultations.answers(preConsultationId), data),

  retryFollowUp: (preConsultationId: PreConsultationId, data: PendingFollowUpActionRequest) =>
    http.post<AnamnesisConversationDto>(
      endpoints.preConsultations.retryFollowUp(preConsultationId),
      data
    ),

  skipFollowUp: (preConsultationId: PreConsultationId, data: PendingFollowUpActionRequest) =>
    http.post<AnamnesisConversationDto>(
      endpoints.preConsultations.skipFollowUp(preConsultationId),
      data
    )
});

export type PreConsultationRepository = ReturnType<typeof createPreConsultationRepository>;

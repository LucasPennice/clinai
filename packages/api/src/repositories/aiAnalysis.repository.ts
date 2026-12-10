import type {
  Appointment,
  AppointmentAiAnalysisDto,
  AttachedStudy,
  ConcordanceEvaluationDto
} from '@clinai/domain';
import { endpoints } from '@clinai/config';

import type { HttpService } from '../http/types.ts';
import type { RecordConcordanceEvaluationInput } from '../schemas/aiAnalysis.schemas.ts';

export const createAiAnalysisRepository = (http: HttpService) => ({
  get: (appointmentId: Appointment['id']) =>
    http.get<AppointmentAiAnalysisDto>(endpoints.appointments.aiAnalysis(appointmentId)),
  evaluateConcordance: (
    appointmentId: Appointment['id'],
    attachedStudyId: AttachedStudy['id'],
    evaluation: RecordConcordanceEvaluationInput
  ) =>
    http.post<ConcordanceEvaluationDto>(
      endpoints.appointments.concordanceEvaluation(appointmentId, attachedStudyId),
      evaluation
    )
});

export type AiAnalysisRepository = ReturnType<typeof createAiAnalysisRepository>;

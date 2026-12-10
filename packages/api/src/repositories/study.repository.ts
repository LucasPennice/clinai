import type { AttachedStudy, AttachedStudyForPatientDto, PreConsultation } from '@clinai/domain';
import { endpoints } from '@clinai/config';

import type { HttpService } from '../http/types.ts';

type PreConsultationId = PreConsultation['id'];

export const createStudyRepository = (http: HttpService) => ({
  list: (preConsultationId: PreConsultationId) =>
    http.get<AttachedStudyForPatientDto[]>(endpoints.preConsultations.studies(preConsultationId)),

  upload: (preConsultationId: PreConsultationId, body: FormData) =>
    http.post<AttachedStudyForPatientDto>(
      endpoints.preConsultations.studies(preConsultationId),
      body
    ),

  remove: (preConsultationId: PreConsultationId, studyId: AttachedStudy['id']) =>
    http.delete<void>(endpoints.preConsultations.study(preConsultationId, studyId))
});

export type StudyRepository = ReturnType<typeof createStudyRepository>;

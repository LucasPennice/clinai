import type { PreConsultation, StudyType } from '@clinai/domain';

export interface UseStudyUploadParams {
  preConsultationId: PreConsultation['id'];
  type: StudyType;
  studyDate: string | null;
  dateError: () => string | null;
}

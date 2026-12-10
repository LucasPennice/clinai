import type { RecordConcordanceEvaluationInput } from '@clinai/api';
import type { Appointment, AttachedStudy } from '@clinai/domain';

export interface EvaluateConcordanceVariables {
  appointmentId: Appointment['id'];

  attachedStudyId: AttachedStudy['id'];

  evaluation: RecordConcordanceEvaluationInput;
}

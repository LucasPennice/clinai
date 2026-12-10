import type { Appointment, AttachedStudy } from '@clinai/domain';

export interface ConcordanceFormProps {
  appointmentId: Appointment['id'];

  attachedStudyId: AttachedStudy['id'];

  isLastToRate: boolean;

  onSaved: () => void;
}

import type { Appointment } from '@clinai/domain';
import type { DiagnosisFormValues } from './DiagnosisFormValues';

export interface DiagnosisSubmitOptions {
  appointmentId: Appointment['id'];

  values: DiagnosisFormValues;

  needsSave: boolean;

  onSealed: () => void;
}

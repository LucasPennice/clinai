import type { SaveDiagnosisDraftInput } from '@clinai/api';
import type { Appointment } from '@clinai/domain';

export interface SaveDiagnosisDraftVariables {
  appointmentId: Appointment['id'];

  draft: SaveDiagnosisDraftInput;
}

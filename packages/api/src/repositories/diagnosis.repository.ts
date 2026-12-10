import type { Appointment, AppointmentDiagnosisDto } from '@clinai/domain';
import { endpoints } from '@clinai/config';

import type { HttpService } from '../http/types.ts';
import type { SaveDiagnosisDraftInput } from '../schemas/diagnosis.schemas.ts';

export const createDiagnosisRepository = (http: HttpService) => ({
  get: (appointmentId: Appointment['id']) =>
    http.get<AppointmentDiagnosisDto>(endpoints.appointments.diagnosis(appointmentId)),
  saveDraft: (appointmentId: Appointment['id'], draft: SaveDiagnosisDraftInput) =>
    http.put<AppointmentDiagnosisDto>(endpoints.appointments.diagnosis(appointmentId), draft),
  seal: (appointmentId: Appointment['id']) =>
    http.post<AppointmentDiagnosisDto>(endpoints.appointments.sealDiagnosis(appointmentId))
});

export type DiagnosisRepository = ReturnType<typeof createDiagnosisRepository>;

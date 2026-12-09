import type { Appointment, AppointmentDetailDto } from '@clinai/domain';
import { endpoints } from '@clinai/config';

import type { HttpService } from '../http/types.ts';

export const createAppointmentRepository = (http: HttpService) => ({
  listMine: () => http.get<AppointmentDetailDto[]>(endpoints.appointments.me),
  getById: (appointmentId: Appointment['id']) =>
    http.get<AppointmentDetailDto>(endpoints.appointments.byId(appointmentId))
});

export type AppointmentRepository = ReturnType<typeof createAppointmentRepository>;

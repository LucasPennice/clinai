import type { Appointment, AppointmentDetailDto, DoctorAgendaDto } from '@clinai/domain';
import { endpoints } from '@clinai/config';

import type { HttpService } from '../http/types.ts';
import type { AgendaQueryInput } from '../schemas/appointment.schemas.ts';

export const createAppointmentRepository = (http: HttpService) => ({
  getAgenda: (query: AgendaQueryInput) =>
    http.get<DoctorAgendaDto>(endpoints.appointments.me, { params: query }),
  getById: (appointmentId: Appointment['id']) =>
    http.get<AppointmentDetailDto>(endpoints.appointments.byId(appointmentId))
});

export type AppointmentRepository = ReturnType<typeof createAppointmentRepository>;

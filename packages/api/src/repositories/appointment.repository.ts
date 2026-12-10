import type {
  Appointment,
  AppointmentDetailDto,
  DoctorAgendaDto,
  DoctorAppointmentRecordDto,
  DoctorConversationDto,
  DoctorHceHistoryDto
} from '@clinai/domain';
import { endpoints } from '@clinai/config';

import type { HttpService } from '../http/types.ts';
import type { AgendaQueryInput } from '../schemas/appointment.schemas.ts';

export const createAppointmentRepository = (http: HttpService) => ({
  getAgenda: (query: AgendaQueryInput) =>
    http.get<DoctorAgendaDto>(endpoints.appointments.me, { params: query }),
  getById: (appointmentId: Appointment['id']) =>
    http.get<AppointmentDetailDto>(endpoints.appointments.byId(appointmentId)),
  getRecord: (appointmentId: Appointment['id']) =>
    http.get<DoctorAppointmentRecordDto>(endpoints.appointments.record(appointmentId)),
  getConversation: (appointmentId: Appointment['id']) =>
    http.get<DoctorConversationDto>(endpoints.appointments.conversation(appointmentId)),
  getHceHistory: (appointmentId: Appointment['id']) =>
    http.get<DoctorHceHistoryDto>(endpoints.appointments.hceHistory(appointmentId))
});

export type AppointmentRepository = ReturnType<typeof createAppointmentRepository>;

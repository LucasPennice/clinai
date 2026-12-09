import type { Appointment } from '@clinai/domain';
import { appointmentRepository } from './appointment.repository.ts';
import { toAppointmentDetail } from './helpers/toAppointmentDetail.ts';

const findDetailById = async (appointmentId: Appointment['id']) => {
  const row = await appointmentRepository.findDetailById(appointmentId);

  return row ? toAppointmentDetail(row) : null;
};

export const appointmentService = { findDetailById };

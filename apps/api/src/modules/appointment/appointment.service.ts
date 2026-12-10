import { type Appointment, AppointmentStatus, type Doctor } from '@clinai/domain';
import { now } from '@backend/infra/clock.ts';
import type { Transaction } from '@backend/infra/db.ts';
import { appointmentRepository } from './appointment.repository.ts';
import { toAppointmentDetail } from './helpers/toAppointmentDetail.ts';
import type {
  AppointmentOwners,
  ExternalAppointmentState,
  ExternalAppointmentStatus
} from './types.ts';

const findDetailById = async (appointmentId: Appointment['id']) => {
  const row = await appointmentRepository.findDetailById(appointmentId);

  return row ? toAppointmentDetail(row, now()) : null;
};

const listDetailsByDoctor = async (doctorId: Doctor['id']) => {
  const rows = await appointmentRepository.listDetailsByDoctor(doctorId);
  const at = now();

  return rows.map((row) => toAppointmentDetail(row, at));
};

const EXTERNAL_STATUS: Record<ExternalAppointmentStatus, AppointmentStatus> = {
  scheduled: AppointmentStatus.Scheduled,
  cancelled: AppointmentStatus.Cancelled
};

const applyExternalState = (
  owners: AppointmentOwners,
  { externalStatus, ...state }: ExternalAppointmentState,
  transaction: Transaction
) =>
  appointmentRepository.applyExternalSnapshot(
    { ...owners, ...state, status: EXTERNAL_STATUS[externalStatus] },
    transaction
  );

export const appointmentService = {
  findDetailById,
  listDetailsByDoctor,
  findOwners: appointmentRepository.findOwners,
  applyExternalState
};

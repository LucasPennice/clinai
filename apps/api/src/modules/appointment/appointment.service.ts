import { type AgendaFilter, type Appointment, AppointmentStatus } from '@clinai/domain';
import { now } from '@backend/infra/clock.ts';
import type { Transaction } from '@backend/infra/db.ts';
import { toClinicDate } from '@backend/utils/clinicTime/toClinicDate.ts';
import { appointmentRepository } from './appointment.repository.ts';
import { ageOn } from './helpers/ageOn.ts';
import { isAttendable } from './helpers/isAttendable.ts';
import { matchesAgendaFilter } from './helpers/matchesAgendaFilter.ts';
import { toAgendaAppointment } from './helpers/toAgendaAppointment.ts';
import { toAppointmentDetail } from './helpers/toAppointmentDetail.ts';
import { toDoctorPreConsultationStatus } from './helpers/toDoctorPreConsultationStatus.ts';
import type {
  AgendaDetails,
  AgendaRow,
  AppointmentOwners,
  ExternalAppointmentState,
  ExternalAppointmentStatus,
  RecordOpening,
  RecordTarget
} from './types.ts';

const findDetailById = async (appointmentId: Appointment['id']) => {
  const row = await appointmentRepository.findDetailById(appointmentId);

  return row ? toAppointmentDetail(row, now()) : null;
};

const findRecordTarget = async (appointmentId: Appointment['id']): Promise<RecordTarget | null> => {
  const row = await appointmentRepository.findRecordRow(appointmentId);

  if (!row) return null;

  const at = now();

  return {
    ...row,
    doctorStatus: toDoctorPreConsultationStatus(row, at),
    patientAge: ageOn(row.patientBirthDate, toClinicDate(at))
  };
};

const markRecordOpened = async (appointmentId: Appointment['id']): Promise<RecordOpening> => {
  const at = now();
  const firstOpenedAt = await appointmentRepository.markRecordOpened(appointmentId, at);

  return { firstOpenedAt, isFirstOpening: firstOpenedAt.getTime() === at.getTime() };
};

const buildAgenda = (
  rows: AgendaRow[],
  details: AgendaDetails,
  { filter, today }: { filter: AgendaFilter; today: string }
) => {
  const clock = { at: now(), today };

  return rows
    .filter(isAttendable)
    .map((row) => toAgendaAppointment(row, details, clock))
    .filter((appointment) => matchesAgendaFilter(appointment, filter));
};

const EXTERNAL_STATUS: Record<ExternalAppointmentStatus, AppointmentStatus> = {
  scheduled: AppointmentStatus.Scheduled,
  in_attention: AppointmentStatus.InProgress,
  attended: AppointmentStatus.Attended,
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
  listAgendaRows: appointmentRepository.listAgendaRows,
  buildAgenda,
  findDetailById,
  findRecordTarget,
  markRecordOpened,
  findOwners: appointmentRepository.findOwners,
  applyExternalState
};

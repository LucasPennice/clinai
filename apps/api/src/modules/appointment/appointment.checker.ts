import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AppErrorCode,
  type Appointment,
  type AppointmentDetailDto,
  type Doctor,
  type Patient
} from '@clinai/domain';

const checkFoundOrThrow = (detail: AppointmentDetailDto | null): AppointmentDetailDto => {
  if (!detail) throw new BaseError(HttpStatus.NotFound, AppErrorCode.NOT_FOUND);

  return detail;
};

const notOwned = () => new BaseError(HttpStatus.Forbidden, AppErrorCode.APPOINTMENT_NOT_OWNED);

const checkDoctorOwnsAppointmentOrThrow = (doctorId: Doctor['id'], appointment: Appointment) => {
  if (appointment.doctorId !== doctorId) throw notOwned();
};

const checkPatientOwnsAppointmentOrThrow = (patientId: Patient['id'], appointment: Appointment) => {
  if (appointment.patientId !== patientId) throw notOwned();
};

export const appointmentChecker = {
  checkFoundOrThrow,
  checkDoctorOwnsAppointmentOrThrow,
  checkPatientOwnsAppointmentOrThrow
};

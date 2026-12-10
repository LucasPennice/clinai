import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, type Appointment, type Doctor, type Patient } from '@clinai/domain';

const checkFoundOrThrow = <Found>(found: Found | null): Found => {
  if (!found) throw new BaseError(HttpStatus.NotFound, AppErrorCode.NOT_FOUND);

  return found;
};

const notOwned = () => new BaseError(HttpStatus.Forbidden, AppErrorCode.APPOINTMENT_NOT_OWNED);

const checkDoctorOwnsAppointmentOrThrow = (
  doctorId: Doctor['id'],
  appointment: Pick<Appointment, 'doctorId'>
) => {
  if (appointment.doctorId !== doctorId) throw notOwned();
};

const checkPatientOwnsAppointmentOrThrow = (
  patientId: Patient['id'],
  appointment: Pick<Appointment, 'patientId'>
) => {
  if (appointment.patientId !== patientId) throw notOwned();
};

export const appointmentChecker = {
  checkFoundOrThrow,
  checkDoctorOwnsAppointmentOrThrow,
  checkPatientOwnsAppointmentOrThrow
};

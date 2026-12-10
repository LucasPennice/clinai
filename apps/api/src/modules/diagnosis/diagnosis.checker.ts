import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, DiagnosisStatus } from '@clinai/domain';

const checkFoundOrThrow = <Found>(found: Found | null): Found => {
  if (!found) throw new BaseError(HttpStatus.NotFound, AppErrorCode.NOT_FOUND);

  return found;
};

const checkNotSealedOrThrow = (diagnosis: { status: DiagnosisStatus } | null) => {
  if (diagnosis?.status === DiagnosisStatus.Sealed) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.DIAGNOSIS_SEALED);
  }
};

const checkAppointmentDayReachedOrThrow = (appointmentDate: string, today: string) => {
  if (appointmentDate > today) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.DIAGNOSIS_BEFORE_APPOINTMENT_DAY);
  }
};

export const diagnosisChecker = {
  checkFoundOrThrow,
  checkNotSealedOrThrow,
  checkAppointmentDayReachedOrThrow
};

import type { DoctorAppointmentRecordDto } from '@clinai/domain';
import { DoctorPreConsultationStatus } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { formatClinicTime } from '@mobile/data/utils/formatClinicTime';
import { PRE_CONSULTATION_STATUS_LINES } from '@mobile/features/DoctorAppointment/_Constants/preConsultationStatusLines';
import { formatClinicMoment } from './formatClinicMoment';
import { formatDuration } from './formatDuration';

const { doctorAppointment } = getTranslations('doctorAppointment');

const formatPreConsultationStatus = (record: DoctorAppointmentRecordDto, today: string) => {
  if (
    record.preConsultationStatus !== DoctorPreConsultationStatus.Completed ||
    !record.confirmedAt
  ) {
    return PRE_CONSULTATION_STATUS_LINES[record.preConsultationStatus];
  }

  const when = formatClinicMoment(record.confirmedAt, today);

  return record.secondsFromConsentToConfirmation === null
    ? replaceTranslation(doctorAppointment.completedOnWithoutDuration, [when])
    : replaceTranslation(doctorAppointment.completedOn, [
        when,
        formatDuration(record.secondsFromConsentToConfirmation)
      ]);
};

export const formatRecordMeta = (record: DoctorAppointmentRecordDto, today: string) =>
  [
    replaceTranslation(doctorAppointment.patientAge, [record.patient.age]),
    replaceTranslation(doctorAppointment.appointmentTime, [formatClinicTime(record.startsAt)]),
    formatPreConsultationStatus(record, today)
  ].join(' · ');

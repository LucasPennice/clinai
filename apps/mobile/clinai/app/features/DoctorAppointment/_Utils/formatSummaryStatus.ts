import type { DoctorAppointmentRecordDto } from '@clinai/domain';
import { PreConsultationSummaryStatus } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { hasConversation } from './hasConversation';

const { doctorAppointment } = getTranslations('doctorAppointment');

export const formatSummaryStatus = (record: DoctorAppointmentRecordDto) => {
  if (record.summary) {
    return record.confirmedAt
      ? doctorAppointment.summary.confirmed
      : doctorAppointment.summary.notConfirmed;
  }

  if (!hasConversation(record)) {
    return doctorAppointment.summary.noSummaryWithoutConversation;
  }

  return record.summaryStatus === PreConsultationSummaryStatus.Generating
    ? doctorAppointment.summary.generating
    : doctorAppointment.summary.noSummary;
};

import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { formatAppointmentDate } from './formatAppointmentDate';
import { formatAppointmentTime } from './formatAppointmentTime';

const { patientHome } = getTranslations('patientHome');

export const formatAppointmentWhen = (startsAt: string) =>
  replaceTranslation(patientHome.appointmentWhen, [
    formatAppointmentDate(startsAt),
    formatAppointmentTime(startsAt)
  ]);

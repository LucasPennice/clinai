import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';

const { doctorAgenda } = getTranslations('doctorAgenda');

export const formatAppointmentCount = (count: number) =>
  count === 1
    ? doctorAgenda.oneAppointment
    : replaceTranslation(doctorAgenda.appointmentCount, [count]);

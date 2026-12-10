import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { formatClinicTime } from '@mobile/data/utils/formatClinicTime';
import { shiftIsoDate } from '@mobile/data/utils/shiftIsoDate';
import { toClinicIsoDate } from '@mobile/data/utils/toClinicIsoDate';

const { doctorAppointment } = getTranslations('doctorAppointment');

export const formatClinicMoment = (at: string, today: string) => {
  const date = toClinicIsoDate(new Date(at));
  const time = formatClinicTime(at);

  if (date === today) {
    return replaceTranslation(doctorAppointment.today, [time]);
  }

  if (date === shiftIsoDate(today, -1)) {
    return replaceTranslation(doctorAppointment.yesterday, [time]);
  }

  const [, month, day] = date.split('-');

  return replaceTranslation(doctorAppointment.onDate, [`${day}/${month}`, time]);
};

import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';

const { doctorAppointment } = getTranslations('doctorAppointment');

const SECONDS_PER_MINUTE = 60;

export const formatDuration = (seconds: number) =>
  seconds < SECONDS_PER_MINUTE
    ? doctorAppointment.durationUnderAMinute
    : replaceTranslation(doctorAppointment.durationMinutes, [
        Math.round(seconds / SECONDS_PER_MINUTE)
      ]);

import { formatClinicTime } from '@mobile/data/utils/formatClinicTime';
import { formatIsoDate } from '@mobile/data/utils/formatIsoDate';
import { toClinicIsoDate } from '@mobile/data/utils/toClinicIsoDate';

export const formatCaseDate = (startsAt: string) =>
  `${formatIsoDate(toClinicIsoDate(new Date(startsAt)))} ${formatClinicTime(startsAt)}`;

import { isPreConsultationClosed } from '@backend/utils/preConsultation/isPreConsultationClosed.ts';
import { isPreConsultationEnabled } from '@backend/utils/preConsultation/isPreConsultationEnabled.ts';
import type { ConsentTarget, ConsentTargetRow } from '../types.ts';

export const toConsentTarget = (row: ConsentTargetRow, at: Date): ConsentTarget => {
  const timing = { appointmentStatus: row.appointmentStatus, startsAt: row.startsAt, at };

  return {
    ...row,
    isClosed: isPreConsultationClosed(timing),
    isEnabled: isPreConsultationEnabled(timing)
  };
};

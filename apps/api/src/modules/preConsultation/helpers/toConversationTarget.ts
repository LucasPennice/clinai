import { isPreConsultationClosed } from '@backend/utils/preConsultation/isPreConsultationClosed.ts';
import type { ConversationTarget, ConversationTargetRow } from '../types.ts';

export const toConversationTarget = (row: ConversationTargetRow, at: Date): ConversationTarget => ({
  ...row,
  isClosed: isPreConsultationClosed({
    appointmentStatus: row.appointmentStatus,
    startsAt: row.startsAt,
    at
  })
});

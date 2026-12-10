import { AnamnesisMessageSender } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { doctorAppointment } = getTranslations('doctorAppointment');

export const CONVERSATION_SENDER_LABELS: Record<AnamnesisMessageSender, string> = {
  [AnamnesisMessageSender.Patient]: doctorAppointment.conversation.sender.patient,
  [AnamnesisMessageSender.Tree]: doctorAppointment.conversation.sender.tree,
  [AnamnesisMessageSender.Ai]: doctorAppointment.conversation.sender.ai
};

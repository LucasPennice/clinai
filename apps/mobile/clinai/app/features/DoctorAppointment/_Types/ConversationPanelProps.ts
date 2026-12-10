import type { DoctorConversationDto } from '@clinai/domain';

export interface ConversationPanelProps {
  conversation: DoctorConversationDto | undefined;

  isLoading: boolean;

  isError: boolean;

  onClose: () => void;
}

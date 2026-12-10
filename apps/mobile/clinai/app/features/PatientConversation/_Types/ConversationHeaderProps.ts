import type { AnamnesisProgressDto } from '@clinai/domain';

export interface ConversationHeaderProps {
  title: string;
  progress: AnamnesisProgressDto | undefined;
  isFinished: boolean;
  onBack: () => void;
}

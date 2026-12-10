export interface PendingFollowUpCardProps {
  isPending: boolean;
  onRetry: () => void;
  onSkip: () => void;
}

export interface SummaryFooterProps {
  doctorName: string;
  hasDrafts: boolean;
  isPending: boolean;
  onApply: () => void;
  onConfirm: () => void;
}

export interface DiagnosisDialogProps {
  testID: string;

  title: string;

  message: string;

  warning: string | null;

  cancelLabel: string;

  cancelTestID: string;

  acceptLabel: string;

  acceptTestID: string;

  onCancel: () => void;

  onAccept: () => void;
}

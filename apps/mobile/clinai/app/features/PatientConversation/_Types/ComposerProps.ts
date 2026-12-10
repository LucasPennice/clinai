export interface ComposerProps {
  text: string;
  isEnabled: boolean;
  canSend: boolean;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onAttach: () => void;
}

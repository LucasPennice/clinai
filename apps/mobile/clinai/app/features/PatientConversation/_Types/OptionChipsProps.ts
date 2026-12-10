import type { ChoiceOption } from './ChoiceOption';

export interface OptionChipsProps {
  options: ChoiceOption[];
  selectedIds: string[];
  isDisabled: boolean;
  onPress: (option: ChoiceOption) => void;
}

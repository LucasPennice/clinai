import { TextInput } from 'react-native';
import { withUnistyles } from 'react-native-unistyles';

export const DiagnosisTextInput = withUnistyles(TextInput, (theme) => ({
  placeholderTextColor: theme.colors.textMuted
}));

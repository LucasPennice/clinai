import { TextInput } from 'react-native';
import { withUnistyles } from 'react-native-unistyles';

export const AnalysisTextInput = withUnistyles(TextInput, (theme) => ({
  placeholderTextColor: theme.colors.textMuted
}));

import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextInput } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useDateInput } from '@mobile/features/Indicators/_Hooks/useDateInput';
import type { RangeDateFieldProps } from '@mobile/features/Indicators/_Types/RangeDateFieldProps';

const { indicators } = getTranslations('indicators');

function RangeDateFieldComponent(props: RangeDateFieldProps) {
  const { label, isoDate, testID, onChange } = props;
  const { input, change } = useDateInput(isoDate, onChange);

  return (
    <Box style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        testID={testID}
        nativeID={testID}
        accessibilityLabel={label}
        placeholder={indicators.datePlaceholder}
        value={input}
        onChangeText={change}
        keyboardType="number-pad"
        style={styles.input}
      />
    </Box>
  );
}

export const RangeDateField = memo(RangeDateFieldComponent);

const styles = StyleSheet.create((theme) => ({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  label: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  },
  input: {
    ...theme.typography.body,
    width: 132,
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text
  }
}));

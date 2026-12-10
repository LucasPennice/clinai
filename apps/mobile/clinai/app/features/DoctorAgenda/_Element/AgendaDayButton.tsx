import { memo } from 'react';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { StyleSheet } from 'react-native-unistyles';
import type { AgendaDayButtonProps } from '@mobile/features/DoctorAgenda/_Types/AgendaDayButtonProps';

function AgendaDayButtonComponent(props: AgendaDayButtonProps) {
  const { children, onPress, accessibilityLabel, testID } = props;

  return (
    <Button
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={styles.button}
    >
      {children}
    </Button>
  );
}

export const AgendaDayButton = memo(AgendaDayButtonComponent);

const styles = StyleSheet.create((theme) => ({
  button: {
    minWidth: 40,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center'
  }
}));

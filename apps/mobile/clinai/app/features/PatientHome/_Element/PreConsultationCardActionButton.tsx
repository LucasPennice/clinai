import { memo } from 'react';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import type { PreConsultationCardActionButtonProps } from '@mobile/features/PatientHome/_Types/PreConsultationCardActionButtonProps';

function PreConsultationCardActionButtonComponent(props: PreConsultationCardActionButtonProps) {
  const { label, testID, onPress } = props;

  return (
    <Button testID={testID} onPress={onPress} style={styles.button}>
      <Text style={styles.label}>{label}</Text>
    </Button>
  );
}

export const PreConsultationCardActionButton = memo(PreConsultationCardActionButtonComponent);

const styles = StyleSheet.create((theme) => ({
  button: {
    height: theme.sizes.control,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  label: {
    ...theme.typography.button,
    color: theme.colors.onPrimary
  }
}));

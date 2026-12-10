import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { LoginTestId } from '@mobile/features/Login/_Constants/loginTestIds';
import type { LoginSubmitButtonProps } from '@mobile/features/Login/_Types/LoginSubmitButtonProps';

const { login } = getTranslations('login');

function LoginSubmitButtonComponent(props: LoginSubmitButtonProps) {
  const { isPending, onPress } = props;

  return (
    <Button
      testID={LoginTestId.SubmitButton}
      disabled={isPending}
      onPress={onPress}
      style={[styles.button, isPending && styles.pending]}
    >
      <Text style={styles.label}>{isPending ? login.submitting : login.submit}</Text>
    </Button>
  );
}

export const LoginSubmitButton = memo(LoginSubmitButtonComponent);

const styles = StyleSheet.create((theme) => ({
  button: {
    height: theme.sizes.control,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary
  },
  pending: {
    backgroundColor: theme.colors.primaryPressed
  },
  label: {
    ...theme.typography.button,
    color: theme.colors.onPrimary
  }
}));

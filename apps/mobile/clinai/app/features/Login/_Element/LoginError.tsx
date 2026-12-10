import { memo } from 'react';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { LoginTestId } from '@mobile/features/Login/_Constants/loginTestIds';
import type { LoginErrorProps } from '@mobile/features/Login/_Types/LoginErrorProps';
import { getLoginErrorTestId } from '@mobile/features/Login/_Utils/getLoginErrorTestId';

function LoginErrorComponent(props: LoginErrorProps) {
  const { failure } = props;

  return (
    <Box testID={LoginTestId.Error} style={styles.banner}>
      <Text
        testID={getLoginErrorTestId(failure.key)}
        accessibilityRole="alert"
        style={styles.message}
      >
        {failure.message}
      </Text>
    </Box>
  );
}

export const LoginError = memo(LoginErrorComponent);

const styles = StyleSheet.create((theme) => ({
  banner: {
    padding: theme.spacing.md - 2,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.dangerSurface
  },
  message: {
    ...theme.typography.label,
    color: theme.colors.onDanger
  }
}));

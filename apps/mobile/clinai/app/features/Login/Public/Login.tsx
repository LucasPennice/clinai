import { useState } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Wrapper } from '@clinai/mobile-shared/components/Layout/Public/Wrapper';
import { TextField } from '@clinai/mobile-shared/components/TextField/Public/TextField';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useSignIn } from '@mobile/data/api/auth/useSignIn';
import { getErrorCode } from '@mobile/data/domain/errors/getErrorCode';
import { getErrorMessage } from '@mobile/data/domain/errors/getErrorMessage';
import { LOGIN_FORM_MAX_WIDTH } from '@mobile/features/Login/_Constants/loginLayout';
import { LoginTestId } from '@mobile/features/Login/_Constants/loginTestIds';
import { MISSING_FIELDS_ERROR_KEY } from '@mobile/features/Login/_Constants/missingFieldsErrorKey';
import { LoginError } from '@mobile/features/Login/_Element/LoginError';
import { LoginHeader } from '@mobile/features/Login/_Element/LoginHeader';
import { LoginSubmitButton } from '@mobile/features/Login/_Element/LoginSubmitButton';

const { login } = getTranslations('login');

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hasMissingFields, setHasMissingFields] = useState(false);
  const signIn = useSignIn();

  const handleError = () => {};

  const submit = () => {
    const credentials = { email: email.trim(), password };
    const isIncomplete = credentials.email === '' || credentials.password === '';

    setHasMissingFields(isIncomplete);
    if (isIncomplete) return;

    signIn.exec(credentials).catch(handleError);
  };

  const failure = hasMissingFields
    ? { key: MISSING_FIELDS_ERROR_KEY, message: login.missingFields }
    : signIn.isError && {
        key: getErrorCode(signIn.error),
        message: getErrorMessage(signIn.error)
      };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboard}
    >
      <Container testID={LoginTestId.Screen} style={styles.page}>
        <Wrapper style={styles.form}>
          <LoginHeader />
          <Content style={styles.fields}>
            <TextField
              testID={LoginTestId.EmailInput}
              label={login.emailLabel}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="username"
              returnKeyType="next"
              editable={!signIn.isPending}
            />
            <TextField
              testID={LoginTestId.PasswordInput}
              label={login.passwordLabel}
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={submit}
              secureTextEntry
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              editable={!signIn.isPending}
            />
          </Content>
          {failure && <LoginError failure={failure} />}
          <LoginSubmitButton isPending={signIn.isPending} onPress={submit} />
        </Wrapper>
      </Container>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create((theme) => ({
  keyboard: {
    flex: 1
  },
  page: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  form: {
    width: '100%',
    maxWidth: LOGIN_FORM_MAX_WIDTH,
    gap: theme.spacing.lg
  },
  fields: {
    gap: theme.spacing.md
  }
}));

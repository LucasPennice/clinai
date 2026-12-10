import { getTranslations } from '@clinai/i18n';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Screen } from '@clinai/mobile-shared/components/Screen/Public/Screen';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';

const { home } = getTranslations('home');

export function SignedOutPage() {
  return (
    <Screen testID="signed-out-screen">
      <Container style={styles.page}>
        <Content style={styles.header}>
          <Text variant={TextVariant.Title}>{home.signedOutTitle}</Text>
          <Text variant={TextVariant.Caption}>{home.signedOutSubtitle}</Text>
        </Content>
      </Container>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  page: {
    flex: 1,
    justifyContent: 'center'
  },
  header: {
    gap: theme.spacing.sm
  }
}));

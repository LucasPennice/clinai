import { getTranslations } from '@clinai/i18n';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Screen } from '@clinai/mobile-shared/components/Screen/Public/Screen';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';

const { home } = getTranslations('home');

export function SplashPage() {
  return (
    <Screen testID="splash-screen">
      <Container style={styles.center}>
        <Text>{home.loading}</Text>
      </Container>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  }
});

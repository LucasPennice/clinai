import { getTranslations } from '@clinai/i18n';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Screen } from '@clinai/mobile-shared/components/Screen/Public/Screen';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { useCurrentUserQuery } from '@mobile/data/api/auth/useCurrentUserQuery';

const { home } = getTranslations('home');

export function PatientHomePage() {
  const { currentUser } = useCurrentUserQuery();

  return (
    <Screen testID="patient-home-screen">
      <Container style={styles.page}>
        <Content style={styles.header}>
          <Text variant={TextVariant.Title}>
            {replaceTranslation(home.patientGreeting, [currentUser?.firstName ?? ''])}
          </Text>
          <Text variant={TextVariant.Caption}>{home.patientSubtitle}</Text>
        </Content>
      </Container>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  page: {
    flex: 1
  },
  header: {
    gap: theme.spacing.sm
  }
}));

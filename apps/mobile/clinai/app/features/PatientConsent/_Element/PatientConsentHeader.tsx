import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { useSafeAreaInsets } from '@clinai/mobile-shared/components/SafeArea/Public/useSafeAreaInsets';
import { StatusBar } from '@clinai/mobile-shared/components/StatusBar/Public/StatusBar';
import { StatusBarStyle } from '@clinai/mobile-shared/components/StatusBar/Public/StatusBarStyle';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import {
  BACK_BUTTON_SIZE,
  CONSENT_MAX_WIDTH,
  HEADER_HEIGHT
} from '@mobile/features/PatientConsent/_Constants/patientConsentLayout';
import { PatientConsentTestId } from '@mobile/features/PatientConsent/_Constants/patientConsentTestIds';
import type { PatientConsentHeaderProps } from '@mobile/features/PatientConsent/_Types/PatientConsentHeaderProps';

const { consent } = getTranslations('consent');

function PatientConsentHeaderComponent(props: PatientConsentHeaderProps) {
  const { onBack } = props;
  const insets = useSafeAreaInsets();

  return (
    <Container style={[styles.header, { paddingTop: insets.top }]}>
      <StatusBar style={StatusBarStyle.Dark} />
      <Content style={styles.row}>
        <Button
          testID={PatientConsentTestId.BackButton}
          accessibilityLabel={consent.back}
          onPress={onBack}
          style={styles.back}
        >
          <Icon name={IconName.ChevronLeft} color="text" />
        </Button>
        <Text style={styles.title}>{consent.headerTitle}</Text>
      </Content>
    </Container>
  );
}

export const PatientConsentHeader = memo(PatientConsentHeaderComponent);

const styles = StyleSheet.create((theme) => ({
  header: {
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    alignItems: 'center'
  },
  row: {
    width: '100%',
    maxWidth: CONSENT_MAX_WIDTH,
    height: HEADER_HEIGHT,
    paddingHorizontal: theme.spacing.md - 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  back: {
    width: BACK_BUTTON_SIZE,
    height: BACK_BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: {
    ...theme.typography.button,
    color: theme.colors.text
  }
}));

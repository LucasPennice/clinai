import { memo, useState } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Wrapper } from '@clinai/mobile-shared/components/Layout/Public/Wrapper';
import { useSafeAreaInsets } from '@clinai/mobile-shared/components/SafeArea/Public/useSafeAreaInsets';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { ScrollView } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { CONSENT_SECTIONS } from '@mobile/features/PatientConsent/_Constants/consentSections';
import { CONSENT_MAX_WIDTH } from '@mobile/features/PatientConsent/_Constants/patientConsentLayout';
import { PatientConsentTestId } from '@mobile/features/PatientConsent/_Constants/patientConsentTestIds';
import { ConsentActions } from '@mobile/features/PatientConsent/_Element/ConsentActions';
import { ConsentError } from '@mobile/features/PatientConsent/_Element/ConsentError';
import { ConsentSection } from '@mobile/features/PatientConsent/_Element/ConsentSection';
import { PatientConsentHeader } from '@mobile/features/PatientConsent/_Element/PatientConsentHeader';
import { RejectConfirmation } from '@mobile/features/PatientConsent/_Element/RejectConfirmation';
import { useDecideAiConsent } from '@mobile/features/PatientConsent/_Hooks/useDecideAiConsent';
import type { PatientConsentProps } from './types';

const { consent } = getTranslations('consent');

function PatientConsentComponent(props: PatientConsentProps) {
  const { preConsultationId, onAccepted, onRejected, onBack } = props;
  const insets = useSafeAreaInsets();
  const [isConfirmingRejection, setIsConfirmingRejection] = useState(false);
  const { accept, reject, isPending, errorMessage } = useDecideAiConsent({
    preConsultationId,
    onAccepted,
    onRejected
  });

  return (
    <Container testID={PatientConsentTestId.Screen} style={styles.screen}>
      <PatientConsentHeader onBack={onBack} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom }}>
        <Wrapper style={styles.main}>
          <Text variant={TextVariant.Display} accessibilityRole="header">
            {consent.title}
          </Text>
          <Text style={styles.intro}>{consent.intro}</Text>
          {CONSENT_SECTIONS.map((section) => (
            <ConsentSection key={section.icon} {...section} />
          ))}
          {errorMessage && <ConsentError message={errorMessage} />}
          {isConfirmingRejection ? (
            <RejectConfirmation
              isPending={isPending}
              onConfirm={reject}
              onCancel={() => setIsConfirmingRejection(false)}
            />
          ) : (
            <ConsentActions
              isPending={isPending}
              onAccept={accept}
              onReject={() => setIsConfirmingRejection(true)}
            />
          )}
        </Wrapper>
      </ScrollView>
    </Container>
  );
}

export const PatientConsent = memo(PatientConsentComponent);

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.surface
  },
  main: {
    width: '100%',
    maxWidth: CONSENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: theme.spacing.screen,
    paddingVertical: theme.spacing.lg,
    gap: theme.spacing.md + 2
  },
  intro: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));

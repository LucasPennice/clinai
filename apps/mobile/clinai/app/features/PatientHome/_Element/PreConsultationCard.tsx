import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { PatientHomeTestId } from '@mobile/features/PatientHome/_Constants/patientHomeTestIds';
import { PreConsultationCardAction } from '@mobile/features/PatientHome/_Constants/PreConsultationCardAction';
import { PreConsultationCardActionButton } from '@mobile/features/PatientHome/_Element/PreConsultationCardActionButton';
import { PreConsultationStatusChip } from '@mobile/features/PatientHome/_Element/PreConsultationStatusChip';
import { SectionLabel } from '@mobile/features/PatientHome/_Element/SectionLabel';
import type { PreConsultationCardProps } from '@mobile/features/PatientHome/_Types/PreConsultationCardProps';
import { formatAppointmentWhen } from '@mobile/features/PatientHome/_Utils/formatAppointmentWhen';
import { getPreConsultationCardAction } from '@mobile/features/PatientHome/_Utils/getPreConsultationCardAction';
import { getPreConsultationDescription } from '@mobile/features/PatientHome/_Utils/getPreConsultationDescription';

const { patientHome } = getTranslations('patientHome');

function PreConsultationCardComponent(props: PreConsultationCardProps) {
  const { preConsultation, isNext, onStart, onContinue, onReviewSummary } = props;
  const action = getPreConsultationCardAction(preConsultation);

  return (
    <Container testID={PatientHomeTestId.Card} style={styles.card}>
      {isNext && <SectionLabel>{patientHome.nextAppointment}</SectionLabel>}
      <Content style={styles.appointment}>
        <Text variant={TextVariant.Label} style={styles.specialty}>
          {preConsultation.specialtyName}
        </Text>
        <Text style={styles.detail}>{preConsultation.doctorName}</Text>
        <Text style={styles.detail}>{formatAppointmentWhen(preConsultation.startsAt)}</Text>
      </Content>
      <PreConsultationStatusChip status={preConsultation.status} />
      <Text style={styles.description}>{getPreConsultationDescription(preConsultation)}</Text>
      {action === PreConsultationCardAction.Start && (
        <PreConsultationCardActionButton
          label={patientHome.startPreConsultation}
          testID={PatientHomeTestId.StartButton}
          onPress={onStart}
        />
      )}
      {action === PreConsultationCardAction.Continue && (
        <PreConsultationCardActionButton
          label={patientHome.continuePreConsultation}
          testID={PatientHomeTestId.ContinueButton}
          onPress={onContinue}
        />
      )}
      {action === PreConsultationCardAction.ReviewSummary && (
        <PreConsultationCardActionButton
          label={patientHome.reviewSummary}
          testID={PatientHomeTestId.ReviewSummaryButton}
          onPress={onReviewSummary}
        />
      )}
    </Container>
  );
}

export const PreConsultationCard = memo(PreConsultationCardComponent);

const styles = StyleSheet.create((theme) => ({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.screen,
    gap: 14,
    ...theme.shadow.light
  },
  appointment: {
    gap: theme.spacing.xs
  },
  specialty: {
    fontSize: 20,
    lineHeight: 26
  },
  detail: {
    color: theme.colors.textMuted
  },
  description: {
    fontSize: 15,
    lineHeight: 21,
    color: theme.colors.textMuted
  }
}));

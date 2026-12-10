import { memo } from 'react';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { StyleSheet } from 'react-native-unistyles';
import { PreConsultationCard } from '@mobile/features/PatientHome/_Element/PreConsultationCard';
import type { AppointmentListProps } from '@mobile/features/PatientHome/_Types/AppointmentListProps';

function AppointmentListComponent(props: AppointmentListProps) {
  const { preConsultations, onStartPreConsultation, onContinuePreConsultation, onReviewSummary } =
    props;

  return (
    <Container style={styles.list}>
      {preConsultations.map((preConsultation, index) => (
        <PreConsultationCard
          key={preConsultation.id}
          preConsultation={preConsultation}
          isNext={index === 0}
          onStart={() => onStartPreConsultation(preConsultation.id)}
          onContinue={() => onContinuePreConsultation(preConsultation.id)}
          onReviewSummary={() => onReviewSummary(preConsultation.id)}
        />
      ))}
    </Container>
  );
}

export const AppointmentList = memo(AppointmentListComponent);

const styles = StyleSheet.create((theme) => ({
  list: {
    gap: theme.spacing.md
  }
}));

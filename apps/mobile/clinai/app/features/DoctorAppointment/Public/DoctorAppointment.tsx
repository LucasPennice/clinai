import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { useAppointmentQuery } from '@mobile/data/api/appointments/useAppointmentQuery';
import { DoctorAppointmentTestId } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentTestIds';
import { formatAppointmentWhen } from '@mobile/features/DoctorAppointment/_Utils/formatAppointmentWhen';
import type { DoctorAppointmentProps } from './types';

const { common, doctorAppointment } = getTranslations('common', 'doctorAppointment');

function DoctorAppointmentComponent(props: DoctorAppointmentProps) {
  const { appointmentId, onBack } = props;
  const { detail, isLoading, isError } = useAppointmentQuery(appointmentId);

  return (
    <Container testID={DoctorAppointmentTestId.Screen} style={styles.screen}>
      <Content style={styles.content}>
        <Button
          testID={DoctorAppointmentTestId.Back}
          accessibilityLabel={doctorAppointment.back}
          onPress={onBack}
          style={styles.back}
        >
          <Text style={styles.backLabel}>{doctorAppointment.back}</Text>
        </Button>
        <Text variant={TextVariant.Caption}>{doctorAppointment.title}</Text>
        {isLoading && <Text variant={TextVariant.Caption}>{common.loading}</Text>}
        {isError && (
          <Text testID={DoctorAppointmentTestId.Error} variant={TextVariant.Caption}>
            {doctorAppointment.loadError}
          </Text>
        )}
        {detail && (
          <>
            <Text testID={DoctorAppointmentTestId.PatientName} variant={TextVariant.Display}>
              {detail.patientName}
            </Text>
            <Text testID={DoctorAppointmentTestId.When} style={styles.when}>
              {formatAppointmentWhen(detail.appointment.startsAt)}
            </Text>
          </>
        )}
      </Content>
    </Container>
  );
}

export const DoctorAppointment = memo(DoctorAppointmentComponent);

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background
  },
  content: {
    padding: theme.spacing.xl,
    gap: theme.spacing.sm
  },
  back: {
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.md
  },
  backLabel: {
    ...theme.typography.label,
    color: theme.colors.primary
  },
  when: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));

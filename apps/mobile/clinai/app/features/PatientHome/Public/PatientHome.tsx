import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Wrapper } from '@clinai/mobile-shared/components/Layout/Public/Wrapper';
import { ScrollView } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useCurrentUserQuery } from '@mobile/data/api/auth/useCurrentUserQuery';
import { useMyPreConsultationsQuery } from '@mobile/data/api/preConsultations/useMyPreConsultationsQuery';
import { PATIENT_HOME_MAX_WIDTH } from '@mobile/features/PatientHome/_Constants/patientHomeLayout';
import { PatientHomeTestId } from '@mobile/features/PatientHome/_Constants/patientHomeTestIds';
import { AppointmentList } from '@mobile/features/PatientHome/_Element/AppointmentList';
import { PatientHomeHeader } from '@mobile/features/PatientHome/_Element/PatientHomeHeader';
import { PatientHomeMessage } from '@mobile/features/PatientHome/_Element/PatientHomeMessage';
import { QuickAccess } from '@mobile/features/PatientHome/_Element/QuickAccess';
import { findStudiesPreConsultationId } from '@mobile/features/PatientHome/_Utils/findStudiesPreConsultationId';
import type { PatientHomeProps } from './types';

const { common, patientHome } = getTranslations('common', 'patientHome');

function PatientHomeComponent(props: PatientHomeProps) {
  const { onStartPreConsultation, onContinuePreConsultation, onReviewSummary, onOpenStudies } =
    props;
  const { currentUser } = useCurrentUserQuery();
  const { preConsultations, isLoading, isError } = useMyPreConsultationsQuery();
  const studiesPreConsultationId = findStudiesPreConsultationId(preConsultations);
  const hasAppointments = preConsultations.length > 0;

  return (
    <Container testID={PatientHomeTestId.Screen} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <PatientHomeHeader firstName={currentUser?.firstName ?? ''} />
        <Wrapper style={styles.main}>
          {isLoading && (
            <PatientHomeMessage message={common.loading} testID={PatientHomeTestId.Empty} />
          )}
          {isError && (
            <PatientHomeMessage message={patientHome.loadError} testID={PatientHomeTestId.Error} />
          )}
          {!isLoading && !isError && !hasAppointments && (
            <PatientHomeMessage message={patientHome.empty} testID={PatientHomeTestId.Empty} />
          )}
          {hasAppointments && (
            <AppointmentList
              preConsultations={preConsultations}
              onStartPreConsultation={onStartPreConsultation}
              onContinuePreConsultation={onContinuePreConsultation}
              onReviewSummary={onReviewSummary}
            />
          )}
          {studiesPreConsultationId && (
            <QuickAccess onOpenStudies={() => onOpenStudies(studiesPreConsultationId)} />
          )}
        </Wrapper>
      </ScrollView>
    </Container>
  );
}

export const PatientHome = memo(PatientHomeComponent);

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background
  },
  scroll: {
    flexGrow: 1
  },
  main: {
    width: '100%',
    maxWidth: PATIENT_HOME_MAX_WIDTH,
    alignSelf: 'center',
    padding: theme.spacing.screen,
    marginTop: -theme.spacing.lg,
    gap: theme.spacing.md
  }
}));

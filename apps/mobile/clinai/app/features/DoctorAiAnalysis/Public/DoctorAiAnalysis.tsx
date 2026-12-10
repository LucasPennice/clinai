import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorWorkspace } from '@mobile/components/DoctorWorkspace/Public/DoctorWorkspace';
import { useAppointmentRecordQuery } from '@mobile/data/api/appointments/useAppointmentRecordQuery';
import { DoctorAiAnalysisTestId } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisTestIds';
import type { DoctorAiAnalysisProps } from './types';

const { doctorAiAnalysis } = getTranslations('doctorAiAnalysis');

function DoctorAiAnalysisComponent(props: DoctorAiAnalysisProps) {
  const { appointmentId, onBack } = props;
  const { record } = useAppointmentRecordQuery(appointmentId);

  return (
    <DoctorWorkspace testID={DoctorAiAnalysisTestId.Screen}>
      <Box style={styles.content}>
        <Button
          testID={DoctorAiAnalysisTestId.Back}
          accessibilityLabel={doctorAiAnalysis.back}
          onPress={onBack}
          style={styles.back}
        >
          <Icon name={IconName.ChevronLeft} color="primary" size={18} />
          <Text style={styles.backLabel}>{doctorAiAnalysis.back}</Text>
        </Button>
        <Box style={styles.titles}>
          <Text
            testID={DoctorAiAnalysisTestId.Title}
            variant={TextVariant.Display}
            style={styles.title}
          >
            {doctorAiAnalysis.title}
          </Text>
          {record && <Text style={styles.meta}>{record.patient.fullName}</Text>}
        </Box>
        <Text testID={DoctorAiAnalysisTestId.Pending} style={styles.meta}>
          {doctorAiAnalysis.pending}
        </Text>
      </Box>
    </DoctorWorkspace>
  );
}

export const DoctorAiAnalysis = memo(DoctorAiAnalysisComponent);

const styles = StyleSheet.create((theme) => ({
  content: {
    padding: theme.spacing.xl,
    gap: 20
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.spacing.xs
  },
  backLabel: {
    ...theme.typography.label,
    color: theme.colors.primary
  },
  titles: {
    gap: theme.spacing.xs
  },
  title: {
    fontSize: 32,
    lineHeight: 38
  },
  meta: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));

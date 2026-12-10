import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorAppointmentTestId } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentTestIds';
import type { RecordHeaderProps } from '@mobile/features/DoctorAppointment/_Types/RecordHeaderProps';
import { formatRecordMeta } from '@mobile/features/DoctorAppointment/_Utils/formatRecordMeta';

const { doctorAppointment } = getTranslations('doctorAppointment');

function RecordHeaderComponent(props: RecordHeaderProps) {
  const { record, today, onRegisterDiagnosis } = props;

  return (
    <Box style={styles.header}>
      <Box style={styles.titles}>
        <Text
          testID={DoctorAppointmentTestId.PatientName}
          variant={TextVariant.Display}
          style={styles.name}
        >
          {record.patient.fullName}
        </Text>
        <Text testID={DoctorAppointmentTestId.Meta} style={styles.meta}>
          {formatRecordMeta(record, today)}
        </Text>
      </Box>
      <Button
        testID={DoctorAppointmentTestId.RegisterDiagnosis}
        accessibilityLabel={doctorAppointment.registerDiagnosis}
        onPress={onRegisterDiagnosis}
        style={styles.diagnosis}
      >
        <Text style={styles.diagnosisLabel}>{doctorAppointment.registerDiagnosis}</Text>
      </Button>
    </Box>
  );
}

export const RecordHeader = memo(RecordHeaderComponent);

const styles = StyleSheet.create((theme) => ({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: theme.spacing.md
  },
  titles: {
    flexShrink: 1,
    gap: theme.spacing.xs
  },
  name: {
    fontSize: 32,
    lineHeight: 38
  },
  meta: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  },
  diagnosis: {
    height: 48,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  diagnosisLabel: {
    ...theme.typography.label,
    color: theme.colors.onPrimary
  }
}));

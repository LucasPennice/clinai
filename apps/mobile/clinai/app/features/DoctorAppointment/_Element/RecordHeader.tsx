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
  const { record, today } = props;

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
      <Box style={styles.action}>
        <Button
          testID={DoctorAppointmentTestId.RegisterDiagnosis}
          accessibilityLabel={doctorAppointment.registerDiagnosis}
          disabled
          style={styles.diagnosis}
        >
          <Text style={styles.diagnosisLabel}>{doctorAppointment.registerDiagnosis}</Text>
        </Button>
        <Text style={styles.hint}>{doctorAppointment.registerDiagnosisSoon}</Text>
      </Box>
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
  action: {
    alignItems: 'flex-end',
    gap: theme.spacing.xs,
    maxWidth: 280
  },
  diagnosis: {
    height: 48,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.5
  },
  diagnosisLabel: {
    ...theme.typography.label,
    color: theme.colors.onPrimary
  },
  hint: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
    textAlign: 'right'
  }
}));

import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { SUMMARY_LABEL_WIDTH } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentLayout';
import type { SummaryRowViewProps } from '@mobile/features/DoctorAppointment/_Types/SummaryRowViewProps';

const { doctorAppointment } = getTranslations('doctorAppointment');

function SummaryRowViewComponent(props: SummaryRowViewProps) {
  const { row } = props;

  return (
    <Box style={styles.row}>
      <Text style={styles.label}>{row.label}</Text>
      <Box style={styles.values}>
        {row.values.map((value) => (
          <Text key={value} style={styles.value}>
            {value}
          </Text>
        ))}
        {row.corrections.map((correction) => (
          <Text key={correction} style={styles.correction}>
            {replaceTranslation(doctorAppointment.summary.patientCorrected, [correction])}
          </Text>
        ))}
      </Box>
    </Box>
  );
}

export const SummaryRowView = memo(SummaryRowViewComponent);

const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border
  },
  label: {
    ...theme.typography.caption,
    width: SUMMARY_LABEL_WIDTH,
    color: theme.colors.textMuted
  },
  values: {
    flex: 1,
    minWidth: 180,
    gap: theme.spacing.xs
  },
  value: {
    ...theme.typography.body,
    color: theme.colors.text
  },
  correction: {
    ...theme.typography.caption,
    alignSelf: 'flex-start',
    paddingVertical: 2,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.primarySurface,
    color: theme.colors.onPrimarySurface
  }
}));

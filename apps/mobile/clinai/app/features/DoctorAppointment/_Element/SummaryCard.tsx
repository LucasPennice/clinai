import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { ALARM_SOURCE_LABELS } from '@mobile/features/DoctorAppointment/_Constants/alarmSourceLabels';
import { CARD_MIN_WIDTH } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentLayout';
import { DoctorAppointmentTestId } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentTestIds';
import type { SummaryCardProps } from '@mobile/features/DoctorAppointment/_Types/SummaryCardProps';
import { buildSummaryRows } from '@mobile/features/DoctorAppointment/_Utils/buildSummaryRows';
import { formatSummaryStatus } from '@mobile/features/DoctorAppointment/_Utils/formatSummaryStatus';
import { hasConversation } from '@mobile/features/DoctorAppointment/_Utils/hasConversation';
import { SummaryRowView } from './SummaryRowView';

const { doctorAppointment } = getTranslations('doctorAppointment');
const { summary: copy } = doctorAppointment;

function SummaryCardComponent(props: SummaryCardProps) {
  const { record, onViewConversation } = props;
  const content = record.summary?.content ?? null;
  const incorporated = record.corrections.filter((correction) => correction.isIncorporated);
  const pending = record.corrections.filter((correction) => !correction.isIncorporated);

  return (
    <Box testID={DoctorAppointmentTestId.SummaryCard} style={styles.card}>
      <Box style={styles.heading}>
        <Text style={styles.title}>{copy.title}</Text>
        <Text testID={DoctorAppointmentTestId.SummaryStatus} style={styles.status}>
          {formatSummaryStatus(record)}
        </Text>
      </Box>
      {content && content.alarmSymptoms.length > 0 && (
        <Box testID={DoctorAppointmentTestId.Alarms} style={styles.alarms}>
          <Box style={styles.blockTitleRow}>
            <Icon name={IconName.Alert} color="onUrgent" size={16} />
            <Text style={styles.alarmTitle}>{copy.alarmsTitle}</Text>
          </Box>
          {content.alarmSymptoms.map((alarm) => (
            <Text key={alarm.description} style={styles.alarmText}>
              {`${alarm.description} · ${ALARM_SOURCE_LABELS[alarm.source]}`}
            </Text>
          ))}
        </Box>
      )}
      {content && (
        <Box>
          {buildSummaryRows(content, incorporated)
            .filter((row) => row.values.length > 0 || row.corrections.length > 0)
            .map((row) => (
              <SummaryRowView key={row.key} row={row} />
            ))}
        </Box>
      )}
      {content && content.hceDiscrepancies.length > 0 && (
        <Box testID={DoctorAppointmentTestId.Discrepancies} style={styles.discrepancies}>
          <Text style={styles.discrepancyTitle}>{copy.discrepanciesTitle}</Text>
          {content.hceDiscrepancies.map((discrepancy) => (
            <Text key={discrepancy.topic} style={styles.discrepancyText}>
              {`${discrepancy.topic}: ${replaceTranslation(copy.discrepancy, [
                discrepancy.patientReport,
                discrepancy.hceRecord
              ])}`}
            </Text>
          ))}
        </Box>
      )}
      {pending.length > 0 && (
        <Box testID={DoctorAppointmentTestId.PendingCorrections} style={styles.pending}>
          <Text style={styles.pendingTitle}>{copy.pendingCorrectionsTitle}</Text>
          {pending.map((correction) => (
            <Text key={correction.id} style={styles.pendingText}>
              {replaceTranslation(copy.patientCorrected, [correction.text])}
            </Text>
          ))}
        </Box>
      )}
      {hasConversation(record) && (
        <Button
          testID={DoctorAppointmentTestId.ViewConversation}
          accessibilityLabel={copy.viewConversation}
          onPress={onViewConversation}
          style={styles.link}
        >
          <Text style={styles.linkLabel}>{copy.viewConversation}</Text>
        </Button>
      )}
    </Box>
  );
}

export const SummaryCard = memo(SummaryCardComponent);

const styles = StyleSheet.create((theme) => ({
  card: {
    flexGrow: 2,
    flexBasis: CARD_MIN_WIDTH,
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.light
  },
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: theme.spacing.sm
  },
  title: {
    ...theme.typography.title,
    fontSize: 22,
    color: theme.colors.text
  },
  status: {
    fontFamily: theme.typography.caption.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.textMuted
  },
  blockTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs
  },
  alarms: {
    gap: theme.spacing.xs,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.urgent
  },
  alarmTitle: {
    ...theme.typography.label,
    color: theme.colors.onUrgent
  },
  alarmText: {
    ...theme.typography.body,
    color: theme.colors.onUrgent
  },
  discrepancies: {
    gap: theme.spacing.xs,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.warningSurface
  },
  discrepancyTitle: {
    ...theme.typography.label,
    color: theme.colors.onWarning
  },
  discrepancyText: {
    ...theme.typography.caption,
    color: theme.colors.onWarning
  },
  pending: {
    gap: theme.spacing.xs,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted
  },
  pendingTitle: {
    ...theme.typography.label,
    color: theme.colors.text
  },
  pendingText: {
    ...theme.typography.caption,
    color: theme.colors.text
  },
  link: {
    alignSelf: 'flex-start'
  },
  linkLabel: {
    ...theme.typography.label,
    color: theme.colors.primary,
    textDecorationLine: 'underline'
  }
}));

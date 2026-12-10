import { memo } from 'react';
import { HceHistoryAvailability } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorAppointmentTestId } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentTestIds';
import type { HistoryCardProps } from '@mobile/features/DoctorAppointment/_Types/HistoryCardProps';
import { buildHistorySections } from '@mobile/features/DoctorAppointment/_Utils/buildHistorySections';

const { doctorAppointment } = getTranslations('doctorAppointment');
const { history: copy } = doctorAppointment;

function HistoryCardComponent(props: HistoryCardProps) {
  const { hceHistory, isLoading, isError } = props;
  const isUnavailable = isError || hceHistory?.availability === HceHistoryAvailability.Unavailable;
  const isNotFound = hceHistory?.availability === HceHistoryAvailability.NotFound;
  const sections = hceHistory?.history ? buildHistorySections(hceHistory.history) : [];

  return (
    <Box testID={DoctorAppointmentTestId.HistoryCard} style={styles.card}>
      <Box style={styles.heading}>
        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.source}>{copy.source}</Text>
      </Box>
      {isLoading && <Text style={styles.message}>{copy.loading}</Text>}
      {isUnavailable && <Text style={styles.message}>{copy.unavailable}</Text>}
      {isNotFound && <Text style={styles.message}>{copy.notFound}</Text>}
      {sections.map((section) => (
        <Box key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          {section.items.map((item) => (
            <Text key={item} style={styles.item}>
              {`• ${item}`}
            </Text>
          ))}
        </Box>
      ))}
    </Box>
  );
}

export const HistoryCard = memo(HistoryCardComponent);

const styles = StyleSheet.create((theme) => ({
  card: {
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.light
  },
  heading: {
    gap: 2
  },
  title: {
    ...theme.typography.title,
    fontSize: 20,
    color: theme.colors.text
  },
  source: {
    fontFamily: theme.typography.caption.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.textMuted
  },
  message: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  },
  section: {
    gap: theme.spacing.xs
  },
  sectionTitle: {
    ...theme.typography.label,
    color: theme.colors.text
  },
  item: {
    ...theme.typography.caption,
    color: theme.colors.text
  }
}));

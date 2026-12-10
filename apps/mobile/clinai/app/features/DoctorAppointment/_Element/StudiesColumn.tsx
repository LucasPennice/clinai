import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorAppointmentTestId } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentTestIds';
import type { StudiesColumnProps } from '@mobile/features/DoctorAppointment/_Types/StudiesColumnProps';
import { StudyCard } from './StudyCard';

const { doctorAppointment } = getTranslations('doctorAppointment');

function StudiesColumnComponent(props: StudiesColumnProps) {
  const { studies, onViewStudy } = props;

  return (
    <Box testID={DoctorAppointmentTestId.StudiesCard} style={styles.column}>
      <Text style={styles.title}>{doctorAppointment.studies.title}</Text>
      {studies.length === 0 && <Text style={styles.empty}>{doctorAppointment.studies.none}</Text>}
      {studies.map((study) => (
        <StudyCard key={study.id} study={study} onView={onViewStudy} />
      ))}
    </Box>
  );
}

export const StudiesColumn = memo(StudiesColumnComponent);

const styles = StyleSheet.create((theme) => ({
  column: {
    gap: theme.spacing.sm
  },
  title: {
    fontFamily: theme.typography.label.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.65,
    textTransform: 'uppercase',
    color: theme.colors.textMuted
  },
  empty: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  }
}));

import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorAgendaTestId } from '@mobile/features/DoctorAgenda/_Constants/doctorAgendaTestIds';
import type { AgendaHeaderProps } from '@mobile/features/DoctorAgenda/_Types/AgendaHeaderProps';
import { formatAgendaDay } from '@mobile/features/DoctorAgenda/_Utils/formatAgendaDay';
import { formatAppointmentCount } from '@mobile/features/DoctorAgenda/_Utils/formatAppointmentCount';
import { AgendaDateField } from './AgendaDateField';
import { AgendaDayButton } from './AgendaDayButton';

const { doctorAgenda } = getTranslations('doctorAgenda');

function AgendaHeaderComponent(props: AgendaHeaderProps) {
  const { date, isToday, appointmentCount, onPreviousDay, onNextDay, onToday, onGoToDate } = props;
  const day = formatAgendaDay(date);
  const summary =
    appointmentCount === null
      ? day
      : replaceTranslation(doctorAgenda.daySummary, [
          day,
          formatAppointmentCount(appointmentCount)
        ]);

  return (
    <Box style={styles.header}>
      <Box style={styles.titles}>
        <Text testID={DoctorAgendaTestId.Title} variant={TextVariant.Display} style={styles.title}>
          {isToday ? doctorAgenda.todayTitle : doctorAgenda.dayTitle}
        </Text>
        <Text testID={DoctorAgendaTestId.DaySummary} style={styles.summary}>
          {summary}
        </Text>
      </Box>
      <Box style={styles.controls}>
        <AgendaDayButton
          testID={DoctorAgendaTestId.PreviousDay}
          accessibilityLabel={doctorAgenda.previousDay}
          onPress={onPreviousDay}
        >
          <Icon name={IconName.ChevronLeft} color="text" size={18} />
        </AgendaDayButton>
        <AgendaDayButton
          testID={DoctorAgendaTestId.Today}
          accessibilityLabel={doctorAgenda.today}
          onPress={onToday}
        >
          <Text variant={TextVariant.Label}>{doctorAgenda.today}</Text>
        </AgendaDayButton>
        <AgendaDayButton
          testID={DoctorAgendaTestId.NextDay}
          accessibilityLabel={doctorAgenda.nextDay}
          onPress={onNextDay}
        >
          <Icon name={IconName.ChevronRight} color="text" size={18} />
        </AgendaDayButton>
        <AgendaDateField onGoToDate={onGoToDate} />
      </Box>
    </Box>
  );
}

export const AgendaHeader = memo(AgendaHeaderComponent);

const styles = StyleSheet.create((theme) => ({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    alignItems: 'flex-end',
    justifyContent: 'space-between'
  },
  titles: {
    gap: theme.spacing.xs
  },
  title: {
    fontSize: 32,
    lineHeight: 38
  },
  summary: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm
  }
}));

import { memo } from 'react';
import { AgendaFilter } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { StyleSheet } from 'react-native-unistyles';
import { useDoctorAgendaQuery } from '@mobile/data/api/appointments/useDoctorAgendaQuery';
import { Workspace } from '@mobile/components/Workspace/Public/Workspace';
import { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import { DoctorAgendaTestId } from '@mobile/features/DoctorAgenda/_Constants/doctorAgendaTestIds';
import { AgendaFilters } from '@mobile/features/DoctorAgenda/_Element/AgendaFilters';
import { AgendaHeader } from '@mobile/features/DoctorAgenda/_Element/AgendaHeader';
import { AgendaMessage } from '@mobile/features/DoctorAgenda/_Element/AgendaMessage';
import { AgendaTable } from '@mobile/features/DoctorAgenda/_Element/AgendaTable';
import { useAgendaDay } from '@mobile/features/DoctorAgenda/_Hooks/useAgendaDay';
import type { DoctorAgendaProps } from './types';

const { common, doctorAgenda } = getTranslations('common', 'doctorAgenda');

function DoctorAgendaComponent(props: DoctorAgendaProps) {
  const { onOpenAppointment, onSelectSection } = props;
  const day = useAgendaDay();
  const { agenda, isLoading, isError } = useDoctorAgendaQuery(day.date, day.filter);
  const appointments = agenda?.appointments ?? [];
  const isEmpty = agenda !== undefined && appointments.length === 0;
  const emptyMessage =
    day.filter === AgendaFilter.All ? doctorAgenda.empty : doctorAgenda.emptyFiltered;

  return (
    <Workspace
      testID={DoctorAgendaTestId.Screen}
      section={WorkspaceSection.Agenda}
      onSelectSection={onSelectSection}
    >
      <Box style={styles.content}>
        <AgendaHeader
          date={day.date}
          isToday={day.isToday}
          appointmentCount={agenda ? appointments.length : null}
          onPreviousDay={day.goToPreviousDay}
          onNextDay={day.goToNextDay}
          onToday={day.goToToday}
          onGoToDate={day.goToDate}
        />
        <AgendaFilters filter={day.filter} onChange={day.setFilter} />
        <Box style={styles.card}>
          {isLoading && (
            <AgendaMessage message={common.loading} testID={DoctorAgendaTestId.Empty} />
          )}
          {isError && (
            <AgendaMessage message={doctorAgenda.loadError} testID={DoctorAgendaTestId.Error} />
          )}
          {isEmpty && <AgendaMessage message={emptyMessage} testID={DoctorAgendaTestId.Empty} />}
          {appointments.length > 0 && (
            <AgendaTable appointments={appointments} onOpenAppointment={onOpenAppointment} />
          )}
        </Box>
      </Box>
    </Workspace>
  );
}

export const DoctorAgenda = memo(DoctorAgendaComponent);

const styles = StyleSheet.create((theme) => ({
  content: {
    padding: theme.spacing.xl,
    gap: theme.spacing.lg
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    ...theme.shadow.light
  }
}));

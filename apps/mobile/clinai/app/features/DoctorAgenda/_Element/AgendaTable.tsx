import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import {
  OPEN_COLUMN_WIDTH,
  TABLE_MIN_WIDTH,
  TIME_COLUMN_WIDTH
} from '@mobile/features/DoctorAgenda/_Constants/doctorAgendaLayout';
import type { AgendaTableProps } from '@mobile/features/DoctorAgenda/_Types/AgendaTableProps';
import { AgendaRow } from './AgendaRow';

const { doctorAgenda } = getTranslations('doctorAgenda');

function AgendaTableComponent(props: AgendaTableProps) {
  const { appointments, onOpenAppointment } = props;

  return (
    <Box style={styles.table}>
      <Box style={styles.headerRow}>
        <Text style={[styles.heading, styles.time]}>{doctorAgenda.columns.time}</Text>
        <Text style={[styles.heading, styles.patient]}>{doctorAgenda.columns.patient}</Text>
        <Text style={[styles.heading, styles.reason]}>{doctorAgenda.columns.reason}</Text>
        <Text style={[styles.heading, styles.status]}>{doctorAgenda.columns.preConsultation}</Text>
        <Text style={[styles.heading, styles.studies]}>{doctorAgenda.columns.studies}</Text>
        <Box style={styles.open} />
      </Box>
      {appointments.map((appointment) => (
        <AgendaRow
          key={appointment.appointmentId}
          appointment={appointment}
          onOpen={onOpenAppointment}
        />
      ))}
    </Box>
  );
}

export const AgendaTable = memo(AgendaTableComponent);

const styles = StyleSheet.create((theme) => ({
  table: {
    flexGrow: 1,
    minWidth: TABLE_MIN_WIDTH
  },
  headerRow: {
    flexDirection: 'row'
  },
  heading: {
    fontFamily: theme.typography.label.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.65,
    textTransform: 'uppercase',
    color: theme.colors.textMuted,
    paddingVertical: 14,
    paddingHorizontal: 20
  },
  time: {
    width: TIME_COLUMN_WIDTH
  },
  patient: {
    flex: 3
  },
  reason: {
    flex: 4
  },
  status: {
    flex: 4
  },
  studies: {
    flex: 3
  },
  open: {
    width: OPEN_COLUMN_WIDTH
  }
}));

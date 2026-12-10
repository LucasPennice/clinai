import { memo } from 'react';
import { AppointmentStatus } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import {
  ATTENDED_ROW_OPACITY,
  OPEN_COLUMN_WIDTH,
  TIME_COLUMN_WIDTH
} from '@mobile/features/DoctorAgenda/_Constants/doctorAgendaLayout';
import { DoctorAgendaTestId } from '@mobile/features/DoctorAgenda/_Constants/doctorAgendaTestIds';
import type { AgendaRowProps } from '@mobile/features/DoctorAgenda/_Types/AgendaRowProps';
import { formatAgendaTime } from '@mobile/features/DoctorAgenda/_Utils/formatAgendaTime';
import { formatStudyTypes } from '@mobile/features/DoctorAgenda/_Utils/formatStudyTypes';
import { PreConsultationStatusTag } from './PreConsultationStatusTag';
import { UrgentTag } from './UrgentTag';

const { doctorAgenda } = getTranslations('doctorAgenda');

function AgendaRowComponent(props: AgendaRowProps) {
  const { appointment, onOpen } = props;
  const isAttended = appointment.attentionStatus === AppointmentStatus.Attended;
  const patient = replaceTranslation(doctorAgenda.patientWithAge, [
    appointment.patient.fullName,
    appointment.patient.age
  ]);

  const rowStyles = styles.useVariants({
    isAttended,
    hasReason: appointment.reasonForVisit !== null
  });

  return (
    <View
      testID={DoctorAgendaTestId.Row}
      accessibilityHint={isAttended ? doctorAgenda.attended : undefined}
      style={rowStyles.row}
    >
      <Text style={[rowStyles.cell, rowStyles.time]}>{formatAgendaTime(appointment.startsAt)}</Text>
      <Text style={[rowStyles.cell, rowStyles.patient]}>{patient}</Text>
      <Text style={[rowStyles.cell, rowStyles.reason]}>
        {appointment.reasonForVisit ?? doctorAgenda.noData}
      </Text>
      <Box style={[rowStyles.cell, rowStyles.status]}>
        <PreConsultationStatusTag status={appointment.preConsultationStatus} />
        {appointment.isUrgent && <UrgentTag source={appointment.urgencySource} />}
      </Box>
      <Text style={[rowStyles.cell, rowStyles.studies]}>
        {formatStudyTypes(appointment.studyTypes)}
      </Text>
      <Box style={[rowStyles.cell, rowStyles.open]}>
        <Button
          testID={DoctorAgendaTestId.Open}
          accessibilityLabel={replaceTranslation(doctorAgenda.openPatient, [
            appointment.patient.fullName
          ])}
          onPress={() => onOpen(appointment.appointmentId)}
        >
          <Text style={rowStyles.openLabel}>{doctorAgenda.open}</Text>
        </Button>
      </Box>
    </View>
  );
}

export const AgendaRow = memo(AgendaRowComponent);

const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    variants: {
      isAttended: {
        true: { opacity: ATTENDED_ROW_OPACITY },
        false: {}
      }
    }
  },
  cell: {
    ...theme.typography.body,
    fontSize: 15,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: 20
  },
  time: {
    width: TIME_COLUMN_WIDTH,
    fontFamily: theme.typography.label.fontFamily
  },
  patient: {
    flex: 3
  },
  reason: {
    flex: 4,
    variants: {
      hasReason: {
        true: {},
        false: { color: theme.colors.textMuted }
      }
    }
  },
  status: {
    flex: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  studies: {
    flex: 3
  },
  open: {
    width: OPEN_COLUMN_WIDTH
  },
  openLabel: {
    ...theme.typography.label,
    color: theme.colors.primary
  }
}));

import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { Workspace } from '@mobile/components/Workspace/Public/Workspace';
import { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import { useAppointmentConversationQuery } from '@mobile/data/api/appointments/useAppointmentConversationQuery';
import { useAppointmentHceHistoryQuery } from '@mobile/data/api/appointments/useAppointmentHceHistoryQuery';
import { useAppointmentRecordQuery } from '@mobile/data/api/appointments/useAppointmentRecordQuery';
import { CARD_MIN_WIDTH } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentLayout';
import { DoctorAppointmentTestId } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentTestIds';
import { PRE_CONSULTATION_NOTICES } from '@mobile/features/DoctorAppointment/_Constants/preConsultationNotices';
import { ConversationPanel } from '@mobile/features/DoctorAppointment/_Element/ConversationPanel';
import { HistoryCard } from '@mobile/features/DoctorAppointment/_Element/HistoryCard';
import { RecordHeader } from '@mobile/features/DoctorAppointment/_Element/RecordHeader';
import { RecordNotice } from '@mobile/features/DoctorAppointment/_Element/RecordNotice';
import { StudiesColumn } from '@mobile/features/DoctorAppointment/_Element/StudiesColumn';
import { StudyViewer } from '@mobile/features/DoctorAppointment/_Element/StudyViewer';
import { SummaryCard } from '@mobile/features/DoctorAppointment/_Element/SummaryCard';
import { useRecordPanels } from '@mobile/features/DoctorAppointment/_Hooks/useRecordPanels';
import { useRecordToday } from '@mobile/features/DoctorAppointment/_Hooks/useRecordToday';
import type { DoctorAppointmentProps } from './types';

const { common, doctorAppointment } = getTranslations('common', 'doctorAppointment');

function DoctorAppointmentComponent(props: DoctorAppointmentProps) {
  const { appointmentId, onBack, onRegisterDiagnosis, onSelectSection } = props;
  const today = useRecordToday();
  const panels = useRecordPanels();
  const { record, isLoading, isError } = useAppointmentRecordQuery(appointmentId);
  const hce = useAppointmentHceHistoryQuery(appointmentId);
  const conversation = useAppointmentConversationQuery(appointmentId, panels.isConversationOpen);
  const notice = record ? PRE_CONSULTATION_NOTICES[record.preConsultationStatus] : null;

  return (
    <Workspace
      testID={DoctorAppointmentTestId.Screen}
      section={WorkspaceSection.Agenda}
      onSelectSection={onSelectSection}
    >
      <Box style={styles.content}>
        <Button
          testID={DoctorAppointmentTestId.Back}
          accessibilityLabel={doctorAppointment.back}
          onPress={onBack}
          style={styles.back}
        >
          <Icon name={IconName.ChevronLeft} color="primary" size={18} />
          <Text style={styles.backLabel}>{doctorAppointment.back}</Text>
        </Button>
        {isLoading && (
          <Text testID={DoctorAppointmentTestId.Loading} style={styles.message}>
            {common.loading}
          </Text>
        )}
        {isError && (
          <Text testID={DoctorAppointmentTestId.Error} style={styles.message}>
            {doctorAppointment.loadError}
          </Text>
        )}
        {record && (
          <>
            <RecordHeader record={record} today={today} onRegisterDiagnosis={onRegisterDiagnosis} />
            {notice && <RecordNotice message={notice} />}
            <Box style={styles.grid}>
              <SummaryCard record={record} onViewConversation={panels.openConversation} />
              <Box style={styles.side}>
                <HistoryCard
                  hceHistory={hce.hceHistory}
                  isLoading={hce.isLoading}
                  isError={hce.isError}
                />
                <StudiesColumn studies={record.attachedStudies} onViewStudy={panels.openStudy} />
              </Box>
            </Box>
          </>
        )}
      </Box>
      {panels.isConversationOpen && (
        <ConversationPanel
          conversation={conversation.conversation}
          isLoading={conversation.isLoading}
          isError={conversation.isError}
          onClose={panels.closeConversation}
        />
      )}
      {panels.viewedStudy && <StudyViewer study={panels.viewedStudy} onClose={panels.closeStudy} />}
    </Workspace>
  );
}

export const DoctorAppointment = memo(DoctorAppointmentComponent);

const styles = StyleSheet.create((theme) => ({
  content: {
    padding: theme.spacing.xl,
    gap: theme.spacing.lg
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.spacing.xs
  },
  backLabel: {
    ...theme.typography.label,
    color: theme.colors.primary
  },
  message: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: theme.spacing.lg
  },
  side: {
    flexGrow: 1,
    flexBasis: CARD_MIN_WIDTH,
    gap: theme.spacing.lg
  }
}));

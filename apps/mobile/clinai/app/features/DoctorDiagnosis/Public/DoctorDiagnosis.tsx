import { memo } from 'react';
import { DiagnosisStatus } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { Workspace } from '@mobile/components/Workspace/Public/Workspace';
import { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import { useAppointmentRecordQuery } from '@mobile/data/api/appointments/useAppointmentRecordQuery';
import { useCurrentUserQuery } from '@mobile/data/api/auth/useCurrentUserQuery';
import { useAppointmentDiagnosisQuery } from '@mobile/data/api/diagnoses/useAppointmentDiagnosisQuery';
import { DoctorDiagnosisTestId } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisTestIds';
import { AiLockedPanel } from '@mobile/features/DoctorDiagnosis/_Element/AiLockedPanel';
import { DiagnosisEditor } from '@mobile/features/DoctorDiagnosis/_Element/DiagnosisEditor';
import { DiagnosisHeader } from '@mobile/features/DoctorDiagnosis/_Element/DiagnosisHeader';
import { SealedDiagnosis } from '@mobile/features/DoctorDiagnosis/_Element/SealedDiagnosis';
import { formatDiagnosisMeta } from '@mobile/features/DoctorDiagnosis/_Utils/formatDiagnosisMeta';
import { hasChestXray } from '@mobile/features/DoctorDiagnosis/_Utils/hasChestXray';
import type { DoctorDiagnosisProps } from './types';

const { common, doctorDiagnosis } = getTranslations('common', 'doctorDiagnosis');

function DoctorDiagnosisComponent(props: DoctorDiagnosisProps) {
  const { appointmentId, onBack, leaveGuard, onViewAiAnalysis, onDone, onSelectSection } = props;
  const record = useAppointmentRecordQuery(appointmentId);
  const diagnosis = useAppointmentDiagnosisQuery(appointmentId);
  const { currentUser } = useCurrentUserQuery();
  const studies = record.record?.attachedStudies ?? [];
  const saved = diagnosis.appointmentDiagnosis?.diagnosis ?? null;
  const isLoaded = record.record !== undefined && diagnosis.appointmentDiagnosis !== undefined;

  const handleSealed = () => (hasChestXray(studies) ? onViewAiAnalysis() : onDone());

  return (
    <Workspace
      testID={DoctorDiagnosisTestId.Screen}
      section={WorkspaceSection.Agenda}
      onSelectSection={onSelectSection}
    >
      <Box style={styles.content}>
        <DiagnosisHeader
          title={
            record.record
              ? replaceTranslation(doctorDiagnosis.title, [record.record.patient.fullName])
              : null
          }
          meta={
            record.record
              ? formatDiagnosisMeta(
                  record.record.startsAt,
                  currentUser?.specialtyNames.join(', ') ?? ''
                )
              : null
          }
          onBack={onBack}
        />
        {(record.isLoading || diagnosis.isLoading) && (
          <Text testID={DoctorDiagnosisTestId.Loading} style={styles.message}>
            {common.loading}
          </Text>
        )}
        {(record.isError || diagnosis.isError) && (
          <Text testID={DoctorDiagnosisTestId.Error} style={styles.message}>
            {doctorDiagnosis.loadError}
          </Text>
        )}
        {isLoaded && (
          <Box style={styles.grid}>
            {saved?.status === DiagnosisStatus.Sealed ? (
              <SealedDiagnosis
                diagnosis={saved}
                studies={studies}
                onViewAiAnalysis={onViewAiAnalysis}
              />
            ) : (
              <>
                <DiagnosisEditor
                  appointmentId={appointmentId}
                  saved={saved}
                  studies={studies}
                  leaveGuard={leaveGuard}
                  onSealed={handleSealed}
                />
                <AiLockedPanel />
              </>
            )}
          </Box>
        )}
      </Box>
    </Workspace>
  );
}

export const DoctorDiagnosis = memo(DoctorDiagnosisComponent);

const styles = StyleSheet.create((theme) => ({
  content: {
    padding: theme.spacing.xl,
    gap: 20
  },
  message: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 20
  }
}));

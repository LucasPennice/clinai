import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { Workspace } from '@mobile/components/Workspace/Public/Workspace';
import { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import { useAppointmentAiAnalysisQuery } from '@mobile/data/api/aiAnalysis/useAppointmentAiAnalysisQuery';
import { useAppointmentRecordQuery } from '@mobile/data/api/appointments/useAppointmentRecordQuery';
import { DoctorAiAnalysisTestId } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisTestIds';
import { AnalysisHeader } from '@mobile/features/DoctorAiAnalysis/_Element/AnalysisHeader';
import { StudyAnalysis } from '@mobile/features/DoctorAiAnalysis/_Element/StudyAnalysis';
import { StudyTabs } from '@mobile/features/DoctorAiAnalysis/_Element/StudyTabs';
import { useSelectedStudy } from '@mobile/features/DoctorAiAnalysis/_Hooks/useSelectedStudy';
import { findNextToRate } from '@mobile/features/DoctorAiAnalysis/_Utils/findNextToRate';
import { formatAnalysisMeta } from '@mobile/features/DoctorAiAnalysis/_Utils/formatAnalysisMeta';
import type { DoctorAiAnalysisProps } from './types';

const { common, doctorAiAnalysis } = getTranslations('common', 'doctorAiAnalysis');

function DoctorAiAnalysisComponent(props: DoctorAiAnalysisProps) {
  const { appointmentId, onBack, onDone, onSelectSection } = props;
  const { record } = useAppointmentRecordQuery(appointmentId);
  const { aiAnalysis, isLoading, isError } = useAppointmentAiAnalysisQuery(appointmentId);
  const studies = aiAnalysis?.studies ?? [];
  const { selected, select } = useSelectedStudy(studies);
  const sealedAt = aiAnalysis?.diagnosis.sealedAt;
  const nextToRate = selected ? findNextToRate(studies, selected.attachedStudyId) : null;

  const handleRated = () => (nextToRate ? select(nextToRate.attachedStudyId) : onDone());

  return (
    <Workspace
      testID={DoctorAiAnalysisTestId.Screen}
      section={WorkspaceSection.Agenda}
      onSelectSection={onSelectSection}
    >
      <Box style={styles.content}>
        <AnalysisHeader
          meta={record && sealedAt ? formatAnalysisMeta(record.patient.fullName, sealedAt) : null}
          onBack={onBack}
        />
        {isLoading && (
          <Text testID={DoctorAiAnalysisTestId.Loading} style={styles.message}>
            {common.loading}
          </Text>
        )}
        {isError && (
          <Text testID={DoctorAiAnalysisTestId.Error} style={styles.message}>
            {doctorAiAnalysis.loadError}
          </Text>
        )}
        {aiAnalysis && selected && (
          <>
            {studies.length > 1 && (
              <StudyTabs
                studies={studies}
                selectedId={selected.attachedStudyId}
                onSelect={select}
              />
            )}
            <StudyAnalysis
              appointmentId={appointmentId}
              study={selected}
              diagnosis={aiAnalysis.diagnosis}
              lowConcordanceNotice={aiAnalysis.lowConcordanceNotice}
              isLastToRate={nextToRate === null}
              onRated={handleRated}
              onDone={onDone}
            />
          </>
        )}
      </Box>
    </Workspace>
  );
}

export const DoctorAiAnalysis = memo(DoctorAiAnalysisComponent);

const styles = StyleSheet.create((theme) => ({
  content: {
    padding: theme.spacing.xl,
    gap: 20
  },
  message: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));

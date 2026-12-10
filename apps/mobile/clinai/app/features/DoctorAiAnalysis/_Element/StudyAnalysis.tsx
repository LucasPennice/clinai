import { memo } from 'react';
import { DoctorAiComparisonStatus } from '@clinai/domain';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { StyleSheet } from 'react-native-unistyles';
import type { StudyAnalysisProps } from '@mobile/features/DoctorAiAnalysis/_Types/StudyAnalysisProps';
import { canRate } from '@mobile/features/DoctorAiAnalysis/_Utils/canRate';
import { ComparisonGenerating } from './ComparisonGenerating';
import { ComparisonPanel } from './ComparisonPanel';
import { ConcordanceForm } from './ConcordanceForm';
import { DiagnosisCard } from './DiagnosisCard';
import { InterpretationCard } from './InterpretationCard';
import { RecordedEvaluation } from './RecordedEvaluation';

function StudyAnalysisComponent(props: StudyAnalysisProps) {
  const { appointmentId, study, diagnosis, lowConcordanceNotice, isLastToRate, onRated, onDone } =
    props;
  const finding =
    diagnosis.findings.find((item) => item.attachedStudyId === study.attachedStudyId)?.text ?? null;

  return (
    <Box style={styles.study}>
      <Box style={styles.cards}>
        <DiagnosisCard diagnosis={diagnosis} finding={finding} />
        <InterpretationCard
          interpretation={study.interpretation}
          lowConcordanceNotice={lowConcordanceNotice}
        />
      </Box>
      {study.comparison?.status === DoctorAiComparisonStatus.Generating && <ComparisonGenerating />}
      {study.comparison?.status === DoctorAiComparisonStatus.Ready && study.comparison.content && (
        <ComparisonPanel content={study.comparison.content} />
      )}
      {study.evaluation && <RecordedEvaluation evaluation={study.evaluation} onDone={onDone} />}
      {canRate(study) && (
        <ConcordanceForm
          key={study.attachedStudyId}
          appointmentId={appointmentId}
          attachedStudyId={study.attachedStudyId}
          isLastToRate={isLastToRate}
          onSaved={onRated}
        />
      )}
    </Box>
  );
}

export const StudyAnalysis = memo(StudyAnalysisComponent);

const styles = StyleSheet.create({
  study: {
    gap: 20
  },
  cards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'stretch',
    gap: 20
  }
});

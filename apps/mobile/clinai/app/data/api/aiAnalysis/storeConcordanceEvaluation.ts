import type { AppointmentAiAnalysisDto, ConcordanceEvaluationDto } from '@clinai/domain';
import { queryClient } from '@mobile/data/api/query/queryClient';
import { aiAnalysisKeys } from './aiAnalysisKeys';
import type { EvaluateConcordanceVariables } from './types';

export const storeConcordanceEvaluation = (
  variables: Pick<EvaluateConcordanceVariables, 'appointmentId' | 'attachedStudyId'>,
  evaluation: ConcordanceEvaluationDto
) => {
  queryClient.setQueryData<AppointmentAiAnalysisDto>(
    aiAnalysisKeys.byAppointment(variables.appointmentId),
    (analysis) =>
      analysis && {
        ...analysis,
        studies: analysis.studies.map((study) =>
          study.attachedStudyId === variables.attachedStudyId ? { ...study, evaluation } : study
        )
      }
  );
};

import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { storeConcordanceEvaluation } from './storeConcordanceEvaluation';
import type { EvaluateConcordanceVariables } from './types';

const evaluateConcordance = async (variables: EvaluateConcordanceVariables) => {
  const evaluation = await apiClient.services.aiAnalysis.evaluateConcordance(
    variables.appointmentId,
    variables.attachedStudyId,
    variables.evaluation
  );
  storeConcordanceEvaluation(variables, evaluation);

  return evaluation;
};

export function useEvaluateConcordance() {
  return useMutation({ mutationFn: evaluateConcordance });
}

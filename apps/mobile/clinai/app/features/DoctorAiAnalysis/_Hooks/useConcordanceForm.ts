import { useState } from 'react';
import type { ConcordanceRating } from '@clinai/domain';
import { useEvaluateConcordance } from '@mobile/data/api/aiAnalysis/useEvaluateConcordance';
import type { ConcordanceFormProps } from '@mobile/features/DoctorAiAnalysis/_Types/ConcordanceFormProps';

export function useConcordanceForm(
  props: Pick<ConcordanceFormProps, 'appointmentId' | 'attachedStudyId' | 'onSaved'>
) {
  const { appointmentId, attachedStudyId, onSaved } = props;
  const [rating, setRating] = useState<ConcordanceRating | null>(null);
  const [comment, setComment] = useState('');
  const evaluate = useEvaluateConcordance();

  const save = () => {
    if (!rating) return;

    evaluate.run(
      { appointmentId, attachedStudyId, evaluation: { rating, comment: comment.trim() || null } },
      { onSuccess: onSaved }
    );
  };

  return {
    rating,
    setRating,
    comment,
    setComment,
    save,
    isSaving: evaluate.isPending,
    hasSaveError: evaluate.isError
  };
}

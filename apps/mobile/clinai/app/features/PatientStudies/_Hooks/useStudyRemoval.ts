import { useState } from 'react';
import type { AttachedStudy, PreConsultation } from '@clinai/domain';
import { useRemoveStudy } from '@mobile/data/api/studies/useRemoveStudy';
import { getErrorMessage } from '@mobile/data/domain/errors/getErrorMessage';

export function useStudyRemoval(
  preConsultationId: PreConsultation['id'],
  onError: (message: string | null) => void
) {
  const removeStudy = useRemoveStudy();
  const [confirmingId, setConfirmingId] = useState<AttachedStudy['id'] | null>(null);

  const confirm = (studyId: AttachedStudy['id']) => {
    onError(null);
    removeStudy
      .exec({ preConsultationId, studyId })
      .catch((error: unknown) => onError(getErrorMessage(error)))
      .finally(() => setConfirmingId(null));
  };

  return {
    confirmingId,
    isRemoving: removeStudy.isPending,
    ask: setConfirmingId,
    keep: () => setConfirmingId(null),
    confirm
  };
}

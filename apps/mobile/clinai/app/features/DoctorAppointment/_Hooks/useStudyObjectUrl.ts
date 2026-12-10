import { useEffect, useMemo } from 'react';
import type { AttachedStudy } from '@clinai/domain';
import { useStudyContentQuery } from '@mobile/data/api/studies/useStudyContentQuery';

export function useStudyObjectUrl(studyId: AttachedStudy['id']) {
  const { content, isLoading, isError } = useStudyContentQuery(studyId);
  const objectUrl = useMemo(() => (content ? URL.createObjectURL(content) : null), [content]);

  useEffect(
    () => () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    },
    [objectUrl]
  );

  return { objectUrl, isLoading, isError };
}

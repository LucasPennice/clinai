import type { AttachedStudy } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { studyKeys } from './studyKeys';

const NEVER_STALE = Infinity;

export function useStudyContentQuery(studyId: AttachedStudy['id']) {
  const { data, isLoading, isError } = useQuery({
    queryKey: studyKeys.content(studyId),
    queryFn: () => apiClient.services.studies.getContent(studyId),
    staleTime: NEVER_STALE
  });

  return { content: data, isLoading, isError };
}

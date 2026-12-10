import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { sessionStorage } from '@mobile/data/store/session/sessionStorage';
import { authKeys } from './authKeys';

const fetchCurrentUser = async () => {
  const accessToken =
    sessionStorage.getAccessToken() ?? (await apiClient.session.refreshAccessToken());

  return accessToken ? apiClient.services.auth.me() : null;
};

export function useCurrentUserQuery() {
  const { data, isLoading, isError } = useQuery({
    queryKey: authKeys.me(),
    queryFn: fetchCurrentUser,
    staleTime: Infinity
  });

  return { currentUser: data ?? null, isLoading, isError };
}

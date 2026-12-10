import type { SessionUserDto } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { queryClient } from '@mobile/data/api/query/queryClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { authKeys } from './authKeys';

const startSession = (user: SessionUserDto) => queryClient.setQueryData(authKeys.me(), user);

export function useSignIn() {
  return useMutation({ mutationFn: apiClient.session.signIn, onSuccess: startSession });
}

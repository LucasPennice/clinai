# How to create an API hook

1. Pick the domain folder `apps/mobile/skillin/app/data/api/<domain>/` (`checkpoints`, `courses`, `users`, ...) and name the file `use<Verb><Noun>.ts` (`useSubmitCheckpointResponse.ts`).
2. Call the service through `useApiClient()` and wrap it in `useMutation` from `@mobile/data/api/useMutation`. Return its result as is.

```ts
import type { SubmitCheckpointResponseRequest } from '@skillin/api';
import useApiClient from '@mobile/data/api/useApiClient';
import useMutation from '@mobile/data/api/useMutation';
import type { MutationSettings } from '@mobile/data/api/types';

export default function useSubmitCheckpointResponse(settings?: MutationSettings) {
  const apiClient = useApiClient();

  const submitCheckpointResponse = async (data: SubmitCheckpointResponseRequest) =>
    apiClient.services.checkpoints.submitResponse(data);

  return useMutation(
    { mutationFn: submitCheckpointResponse },
    { disableGlobalError: true, ...settings }
  );
}
```

- Request types come from `@skillin/api`, DTOs from `@skillin/domain`.
- `mutationFn` is not wrapped in `useCallback`.
- Accept `MutationSettings` (`disableGlobalError`, `networkStatusModal`) only when callers differ on them.
- A mutation that changes server data the app already shows updates the TanStack cache (`setQueryData`, optimistic update or invalidation) inside `data/`, never by dispatching the response into Redux.
- Reads are query hooks whose data stays in the TanStack cache, not `useMutation` plus a Redux dispatch. See "API hooks" in the [hooks skill](../SKILL.md).
- The service method behind it: see the `api` skill.

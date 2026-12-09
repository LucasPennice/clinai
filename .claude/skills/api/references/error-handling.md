# Error handling

## From HTTP to `BaseError`

`AxiosHttpService` runs every failure through `parseApiError` (`packages/api/src/errors/parseApiError.ts`) and throws a `BaseError` (`packages/api/src/errors/BaseError.ts`) with `httpStatus`, `code` (an `AppErrorCode`) and `data`:

- cancelled request: `REQUEST_CANCELED`
- no response (offline): `NETWORK_ERROR`
- otherwise the backend's `code`, or `UNKNOWN_ERROR`; without a code the status picks a default (`HTTP_STATUS_DEFAULT_CODE`).

`401` also calls `onUnauthorized` from the client config (`packages/api/src/client.ts`).

## Global handling in the mobile hook

`apps/mobile/skillin/app/data/api/useMutation.ts` wraps TanStack `useMutation`:

- A failure opens an error snackbar with `getErrorMessage(code)` (`data/domain/errors/getErrorMessage.ts`). Set `disableGlobalError: true` in the options (second argument of `useMutation`; `useSubmitCheckpointResponse` forwards `MutationSettings` to it) when the caller shows its own UI.
- `networkStatusModal` swaps the snackbar for the network-status overlay on network or 5xx errors (`app/data/api/mutation/classifyMutationError.ts`).
- `REQUEST_CANCELED` never shows a snackbar.

## Add an error code

1. Value in `AppErrorCode` (`packages/domain/src/errors.ts`), grouped by domain.
2. Copy in `packages/i18n/src/locales/en/errors.ts` (camelCase key).
3. Entry in `ERROR_MESSAGES` in `apps/mobile/skillin/app/data/domain/errors/getErrorMessage.ts`.
4. The backend throws `BaseError(httpStatus, AppErrorCode.X)` (`backend-architecture` skill).

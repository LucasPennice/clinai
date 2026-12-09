---
paths:
  - "packages/api/**"
  - "apps/mobile/skillin/app/data/api/**"
  - "apps/mobile/skillin/app/data/domain/**"
---

# API client layer

Three layers: **Repository → Service → Hook**.

- **Repository** (`packages/api/src/repositories/<domain>.repository.ts`): factory receiving `HttpService`, typed HTTP calls.
- **Service** (`packages/api/src/services/<domain>.service.ts`): wraps the repository, may trim or transform. Wired in `packages/api/src/client.ts`.
- **API hook** (`apps/mobile/skillin/app/data/api/<domain>/use*.ts`): one TanStack hook per endpoint, calling `apiClient.services.<domain>` through `useApiClient` and the local wrappers in `apps/mobile/skillin/app/data/api/`. Never lives in a feature.

## Adding an endpoint

1. Request/response Zod schemas in `packages/api/src/schemas/<domain>.schemas.ts`.
2. Repository method, service method, wire in `packages/api/src/client.ts`.
3. Thin API hook under `apps/mobile/skillin/app/data/api/<domain>/`.
4. Side effects or multi-step logic go in an action hook: the owner's `_Hooks/` for one feature, `apps/mobile/skillin/app/data/domain/<domain>/` for several (`mobile-mutation-action-hooks`).

Step-by-step, pagination and error handling: the `api` skill. Before deleting or shrinking a live route: the `api-endpoint-compatibility` skill.

## Server state

Rules: [Data](../../docs/client-architecture.md#data) in `docs/client-architecture.md`.

- Server data lives only in the TanStack Query cache. Never copy a response into Redux or a feature store; update it with `setQueryData`, optimistic updates or invalidation, inside `data/`.
- zustand and `@tanstack/react-query` are imported only in `data/`, `_Store/` and the store helpers. Features read server data through `data/` hooks and never import `infra/external`.
- Existing hooks that fetch with `useMutation` and dispatch the result into Redux (`setEnrollments`, `setCourseListItems`, `addEnrollment`) are legacy: do not copy them.

## Conventions

- Mutation hooks return the `useMutation` result as is (`{ run, exec, data, isPending, isError, isSuccess, error }`, see "Mutation hooks" in `docs/client-architecture.md`); callers use `exec(...).then(handleSuccess).catch(handleError)` with named handlers, always with a `.catch`, or `run(variables, { onSuccess: handleSuccess })`.
- Errors are wrapped into `BaseError` (`packages/api/src/errors/BaseError.ts`); codes are `AppErrorCode` in `packages/domain/src/errors.ts`.
- Pagination params live in repository/service, never in UI code.

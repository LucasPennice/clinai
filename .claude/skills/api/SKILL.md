---
name: api
description: API client layer (packages/api plus apps/mobile/clinai/app/data/api). Use when adding, modifying or removing an endpoint on the client side, using an API hook, or building a paginated list. For deletes, shrinking responses or other prod-breaking contract changes, also follow api-endpoint-compatibility.
---

# API client layer

Three layers (summary in `.claude/rules/api-layer.md`): repository and service in `packages/api`, hook in `apps/mobile/clinai/app/data/api/<domain>/`. The same Zod schemas in `packages/api/src/schemas/` validate requests in the backend controllers (`apps/api/src/controllers`) and type the client calls.

Server data lives only in the TanStack Query cache, never in Redux or a feature store ([Data](../../../docs/client-architecture.md#data) in `docs/client-architecture.md`). A read is a `use<Resource>Query` or a `useFetch<Resource>`, never a mutation ("Query hooks" in the same doc).

## Add an endpoint

Done when `npm run all:typecheck` passes and the backend route (`backend-architecture` skill) answers the same path.

1. Path segments and the `endpoints.<domain>` entry in `packages/config/src/pathSegments.ts` and `packages/config/src/endpoints.ts`. Path builders take ids: `byId: (id: string) => ...`.
2. Request schema (`z.strictObject`, for bodies and query alike; the controller parses the whole `req.body` or `req.query`) and `z.infer` type in `packages/api/src/schemas/<domain>.schemas.ts`; export it from `packages/api/src/index.ts` when the backend controller or the app needs it. Response DTOs live in `@clinai/domain` (`domain-dto-naming` rule).
3. Repository method in `packages/api/src/repositories/<domain>.repository.ts`: `http.get<Dto>(endpoints....)`, typed per call. Query params go through `{ params }`, arrays joined with `,`.
4. Service method in `packages/api/src/services/<domain>.service.ts` that forwards to the repository; transform only when the app needs a different shape.
5. A new domain also needs `create<Domain>Service(http)` wired into `services` in `packages/api/src/client.ts`.
6. API hook under `apps/mobile/clinai/app/data/api/<domain>/use<Verb><Noun>.ts`; anatomy and call-site rules are in the `hooks` skill ([API hooks](../hooks/references/how-to-create-a-new-api-hook.md)).

New file names follow the existing `<domain>.repository.ts` / `<domain>.service.ts` / `<domain>.schemas.ts` triple, and imports inside `packages/api/src` end in `.ts`.

## Use an API hook

Rules and examples: [how to use an API hook](../hooks/references/how-to-use-an-api-hook.md). Anything beyond the call (snackbar, alert, client-state dispatch, a callback to the page) goes in an action hook (`mobile-mutation-action-hooks` rule). Features call `data/` hooks, never `infra/external` or TanStack directly.

## Paginated endpoints

[Pagination](references/pagination.md): `PaginatedResponse<T>`, `limit` / `offset`, where the pages live.

## Errors

[Error handling](references/error-handling.md): `BaseError`, `AppErrorCode`, the global snackbar and when to turn it off.

## Change or remove an existing endpoint

Before deleting a backend (`apps/api`) endpoint, shrinking its response or any change that could break deployed clients, follow `api-endpoint-compatibility`. Adding fields is fine; returning less data needs a new version; ask first when in doubt.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `tsc` reports that `<domain>` does not exist on `apiClient.services` | The new domain's service is not wired into `services` in `packages/api/src/client.ts` | Add `<domain>: create<Domain>Service(http)` to `services` in `createApiClient` |
| ESLint in `apps/mobile`: `Import from @clinai/api public exports only.` | The schema or type is imported from `@clinai/api/src/...` because `packages/api/src/index.ts` does not export it | Export it from `packages/api/src/index.ts` and import it from `@clinai/api` |
| The API fails to load a `packages/api` module | A relative import inside `packages/api/src` has no `.ts` extension; `apps/api` loads `@clinai/api` from source | Add the `.ts` extension to the import |
| The new call returns 404 | The API does not register the path the client builds from `endpoints.<domain>` | Register the route with the same `pathSegments.<domain>` entry in `apps/api/src/routes/<domain>.routes.ts` (`backend-architecture` skill) |
| `tsc` fails on `ERROR_MESSAGES` | New `AppErrorCode` without its message entry | Add the entry in `apps/mobile/clinai/app/data/domain/errors/getErrorMessage.ts` |
| Two snackbars, or a snackbar plus custom error UI | Global error handling still on | Pass `disableGlobalError: true` to the API hook and handle the error in `.catch` |
| Unhandled promise rejection | `exec` without `.catch` | Add a named `handleError`, even an empty one |
| Lint L7 on `@tanstack/react-query` | TanStack imported outside `data/` | Move the cache read or update into a `data/api` or `data/domain` hook |
| The screen shows stale data after a mutation | The cache was not updated | Update it in `data/` with `setQueryData`, an optimistic update or invalidation; do not dispatch the response into Redux |

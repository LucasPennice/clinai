# Paginated endpoints

## Contract

`packages/api/src/types.ts`:

```ts
export interface Pagination { total: number; limit: number; offset: number }
export interface PaginatedResponse<T> extends Pagination { data: T[] }
```

- Limits come from `packages/api/src/constants/general.ts` (`MIN_PAGINATION_LIMIT`, `MAX_PAGINATION_LIMIT`, `MIN_PAGINATION_OFFSET`); the params schema uses `z.coerce` with them (`getCoursesListSchema` in `course.schemas.ts`, `lesson.schemas.ts`).
- The repository types the response as `PaginatedResponse<Dto>` and maps params to the query string (`getAllList` in `courses.repository.ts`).

## Client side

Pages are server data: they stay in the TanStack Query cache, never in Redux or a feature store. The paginated query hook lives in `apps/mobile/skillin/app/data/api/<domain>/`.

- Offset, skip, stale-response and `onEndReached` rules (`data/utils/pagination/usePaginatedListEndReached.ts`): the hooks skill, [paginated lists](../../hooks/references/how-to-create-a-centralized-fetching-hook.md).

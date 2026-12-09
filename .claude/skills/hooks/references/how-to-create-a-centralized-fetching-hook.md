# Paginated lists

Pages, filters results and search results are server data: they stay in the TanStack Query cache, never in Redux or a feature store ([Data](../../../../docs/client-architecture.md#data) in `docs/client-architecture.md`).

## Legacy shape: do not copy

`data/domain/categories/useRefreshCategories.ts` fetches with `useMutation`, then dispatches `set...` into Redux. New lists do not follow it.

## New lists

- The paginated query hook lives in `data/api/<domain>/`; the cache holds the pages. The repo has no settled paginated-query convention yet: look for one in `data/api/` and ask if none exists.
- `offset` is `0` on reset, else the number of loaded items; skip a fetch while one is running or when everything is loaded (`items.length >= total`).
- A filter or search change starts a new list; a response for filters that no longer apply is ignored.
- The view wires `onEndReached` through `data/utils/pagination/usePaginatedListEndReached.ts` (`hasMore`, `isLoading`, `isLoadingMore`, `onLoadMore`).
- Page-size constants (`DEFAULT_COURSE_LIST_LIMIT`) sit in the owner's `_Constants/`, or `data/utils/pagination/constants.ts` when shared.

Endpoint side: the `api` skill, [pagination](../../api/references/pagination.md).

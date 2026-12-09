---
name: hooks
description: Where a hook lives and how API hooks and helper hooks are written in apps/mobile. Use whenever you create, move, delete or modify a `use*` hook.
---

# Hooks

Layers and import rules: `docs/client-architecture.md`. New hooks follow it even when the hooks around them are legacy.

Place a `use*` hook by **ownership**, born local and promoted on second use:

| Owner | Where |
|---|---|
| One component | `<Component>/_Hooks/`; its public logic hook (`useSelect`) in `<Component>/Public/` |
| One feature | `features/<Feature>/_Hooks/` |
| A feature's public action | `features/<Feature>/Public/use<Action>.ts` (`navigation-actions` skill) |
| A feature's action registration | `features/<Feature>/_Actions/` |
| One endpoint | `app/data/api/<domain>/` |
| Several features, business | `app/data/domain/<domain>/` |
| A service's API | `_shared/infra/internal/<name>/Public/` (`useSnackbar`, `useAlert`, `useRunAction`) |
| An external SDK | `_shared/infra/external/<sdk>/` (imported only by `infra/internal`, `data/`, `root/`) |

- No app-level `hooks/` folder. A feature never imports another feature's hooks: promote the hook to `data/domain/<domain>/` (or `_shared` when business-agnostic) in the same change. Never into `features/Shared/`.
- Redux primitives: `useAppSelector`, `useAppDispatch` in `app/data/store/`. `useSession` in `app/data/domain/session/`.
- `app/data/navigation/` (`useNavigation`, `navigateWithRef`, `getHomeRoute`) is used only by `root/`, `pages/` and a feature's `_Actions/`. Elsewhere, take a callback prop. Screen hooks that pick no destination (`useGoBack`, `useBeforeRemove`, focus hooks) live in `app/data/navigation/` and are allowed everywhere.
- zustand and TanStack are imported only in `data/`, `_Store/` and the store helpers: a feature hook reaches them through `data/` hooks or its own store's `useXSelector` / `useXDispatch`.
- Effects of a feature view live in a named hook in `_Hooks/` (`useCelebrationTimer`). A hook exists only when it holds real logic.

## API hooks

Server data lives only in the TanStack Query cache: never copy a response into Redux or a feature store.

- Mutations return the `useMutation` result as is: `{ run, exec, data, isPending, isError, isSuccess, error }` ("Mutation hooks" in `docs/client-architecture.md`); write one by [How to create an API hook](references/how-to-create-a-new-api-hook.md).
- The hook never renames `run` or `exec` (`get`, `post`, `execute`); a caller may rename on destructure.
- `exec` returns the promise, for named `.then` / `.catch` handlers. `run` returns nothing and takes per-call `onSuccess` / `onError` / `onSettled`.
- Reads are never mutations (lint `skillin/no-read-mutations`). A screen that shows server data reads a `use<Resource>Query` over `data/api/useQuery` (`useEnrollmentsQuery`); code that triggers a read on its own (an animation, a check on app focus) calls a `useFetch<Resource>` over `data/api/useFetchQuery` (`useFetchMyLessons`). Keys come from `<resource>Keys.ts`; writes and refreshes go through `use<Resource>Cache` ("Query hooks" in `docs/client-architecture.md`).

Call sites: [How to use an API hook](references/how-to-use-an-api-hook.md).

## Helper hooks and action hooks

- A helper's main method is `exec`, returned in an object (`return { exec, isPending }`).
- A hook that exposes actions never subscribes to state: `action-hooks-no-state` rule.
- An API call with side effects (snackbar, alert, client-state dispatch, a callback to the page) lives in an action hook: `mobile-mutation-action-hooks` rule.
- Paginated lists: [Paginated lists](references/how-to-create-a-centralized-fetching-hook.md).

### Lesson playback clock

Exception to "helpers only return `{ exec }`": `useLessonPlaybackClock` (`features/LessonConsumption/_Hooks/`) exposes `exec` (tick and seek policy), `play()` (clock, then native play if no overlay) and the player handlers. Checkpoint and complete triggers stay together; see `.claude/rules/lesson-playback-clock.md`.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| ESLint `skillin/no-inline-promise-handlers` on a `.then` or `.catch` | An inline function is passed as the handler | Declare `handleSuccess` / `handleError` as named functions and pass them by reference |
| Unhandled promise rejection when the request fails | `exec` has no `.catch` | Chain `.catch(handleError)`, even with an empty handler |
| A failure shows the global error snackbar on top of the caller's own error UI | `useMutation` opens a snackbar for every failure | Pass `disableGlobalError: true` (through the hook's `MutationSettings`, or in its `useMutation` options when no caller wants the snackbar) and handle the error in `.catch` |
| Lint L3 on a hook import | A feature imports another feature's hook | Move the hook to `data/domain/<domain>/` and import it from there in both features |
| Lint L7 on `zustand` or `@tanstack/react-query` | Imported outside `data/`, `_Store/` or the store helpers | Wrap the call in a `data/` hook, or read the feature store through its `_Store/Provider.tsx` hooks |
| Lint L8 on an `infra/external` import | A feature or component calls an SDK directly | Add a `data/` hook or service hook that calls the SDK and use that |
| Lint L10 on `useNavigation` | Navigation outside `root/`, `pages/` or `_Actions/` | Expose a callback prop and let the page wire it to the destination's public action |
| Lint L14 on `useEffect` | Effect inside a feature view | Move it to a named hook in the feature's `_Hooks/` |
| Every caller re-renders when an overlay opens | The action hook selects state | Split a state hook from the action hook (`action-hooks-no-state`) |

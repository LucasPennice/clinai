---
name: navigation-actions
description: Navigation actions in apps/mobile, the only way to act on a feature from outside. Use when adding, wiring or running a cross-feature action, a Public/ action hook, defineAction, useRunAction, useRegisterActions, useScreenReady, NavigationActionsProvider, or post-navigation behavior (SkillTree lessonCompleted).
---

# Navigation Actions (mobile)

Source of truth: [Communication](../../../docs/client-architecture.md#communication) and [Services → Navigation actions](../../../docs/client-architecture.md#services) in `docs/client-architecture.md`.

Every public action of a feature is a navigation action: the one way to act on a feature from outside. A feature's store exists only while it is mounted, so the action navigates there, waits until the feature is registered and ready, then runs. A queue runs one action at a time.

- The service lives in `apps/mobile/_shared/infra/internal/navigationActions/`.
- The receiving feature owns its definitions in `_Actions/` and exports one hook per action from `Public/`.
- Callers never import a definition. The page wires the public hook to the caller's callback prop.

## Terminology

| Name | Meaning |
|------|---------|
| `ActionDefinition` | `{ type, beforeRun?, run }` created with `defineAction` in the feature's `_Actions/` |
| Public action hook | `usePlayLessonCompleted()` in `Public/`: returns `(payload) => runAction(definition, payload)` |
| `useRunAction()` | Service hook returning `runAction`; reads the `NavigationActionsProvider` store |
| `ActionResult` | `ConfirmedResult<T>` \| `CancelledResult` \| `AbortedResult` (`ActionStatus`, `AbortReason`) |
| `beforeRun` | `requiresClearScreen`, `prepare(payload)`, `getReadyKey(payload)` |
| Registration | The feature root calls `useRegisterActions(actions, context)`; `run` receives that context + `signal` |
| Readiness | `useScreenReady(key, isReady)` marks the key ready |

## Lifecycle

```
runAction(definition, payload)
        ↓
queued (one action at a time)
        ↓
1. wait for the navigator
2. requiresClearScreen → close alert and snackbar (through their Public hooks)
3. prepare(payload)                        navigates; may use routes.ts
4. wait: feature registered && getReadyKey(payload) ready
5. run({ payload, context: { ...registration context, signal } })
        ↓
confirmed (with data) | cancelled | aborted: expired (not ready within ACTION_READY_TTL_MS) · unmounted (signal aborted) · failed (run threw)
```

## Mounting

`app/root/providers/ServiceProviders.tsx` mounts the service providers once, under `SafeAreaProvider`: `BlurTargetProvider` > `SnackbarProvider` > `NetworkStatusProvider` > `AlertProvider` > `NavigationActionsProvider`. Providers render `children`, never `null`.

## Feature layout

```
features/<Feature>/
  Public/
    use<ActionName>.ts       returns (payload) => runAction(definition, payload)
    types.ts                 payload and result types
  _Actions/
    <actionName>.ts          defineAction(...)
    actions.ts               array passed to useRegisterActions
    constants.ts             *_ACTION_TYPE, *_READY_KEY
    useRegister<Feature>Actions.ts   useRegisterActions + useScreenReady, called by the root component
```

Context types live in `_Types/` (one per file). `run` gets the mounted store's `dispatch` / `getState` through the registration context, never a module-level store.

## Service API

Everything is imported from `@skillin/mobile-shared/infra/internal/navigationActions/Public/`:

| File | Use |
|------|-----|
| `defineAction.ts` | Typed identity for definitions |
| `useRunAction.ts` | Returns `runAction(definition, payload)`; only `Public/` action hooks call it |
| `useRegisterActions.ts`, `useScreenReady.ts` | Registration and readiness, called from the feature's `_Actions/` hook |
| `getScreenReadyKey.ts` | Builds `*_READY_KEY` |
| `useGetHasPendingAction.ts` | Returns a getter for "an action is queued or running" (skip a refresh while one runs) |
| `types.ts` | `ActionStatus`, `AbortReason`, result and definition types |

Reference: `features/SkillTree/` (`_Actions/useRegisterSkillTreeActions.ts`, `Public/usePlayLessonCompleted.ts`), wired in `pages/LessonCompletion.tsx`.

## Checklist: add an action

1. Add `*_ACTION_TYPE` and `*_READY_KEY` (via `getScreenReadyKey`) to the feature's `_Actions/constants.ts`.
2. Payload and result types in `Public/types.ts` (payload is serializable); context type in `_Types/`.
3. Create `_Actions/<name>.ts` with `defineAction<Payload, Result, Context>({ type, beforeRun, run })`.
   - `prepare` navigates to the feature's screen.
   - `run` respects `signal` and returns `{ status: ActionStatus.CONFIRMED, ... }`, a `CancelledResult` or an `AbortedResult`.
4. Add it to `_Actions/actions.ts`.
5. The feature root calls the `_Actions/` registration hook: `useRegisterActions(ACTIONS, context)` and `useScreenReady(READY_KEY, isReady)` with the real readiness condition (data loaded, tree mounted, screen focused).
6. Export `Public/use<ActionName>.ts`.
7. The page calls the public hook and passes the function to the caller's callback prop. The caller handles the result (`void`, or `.then(handleResult).catch(handleError)` with named functions).

## Do / Don't

| Do | Don't |
|----|-------|
| Export the action as a hook from `Public/` | Import a definition or `runAction` from another feature or page |
| Wire it in the page to the caller's prop | Navigate from a feature to another feature's screen |
| Navigation and setup in `beforeRun.prepare` | Do setup inside `run` before the screen is ready |
| Params in the payload | "Selected X" in Redux to pass params |
| Pass fresh context via `useRegisterActions` (read through a ref at run time) | Capture stale closures in the definition |
| Serializable payloads | Functions / JSX in payload |
| Check `signal` in long animations | Ignore unmount aborts |
| Domain actions in the feature's `_Actions/` | Domain actions in the service |

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| Result is `aborted` with `expired` | The feature never registered, or `useScreenReady` never turned true, within `ACTION_READY_TTL_MS` | Check that `prepare` lands on the feature's screen, that `getReadyKey` and `useScreenReady` use the same `*_READY_KEY`, and that the readiness condition can become true |
| Result is `aborted` with `unmounted` | The feature root unmounted while `run` was active | Keep the feature mounted for the whole `run`; do not navigate away inside `run` |
| Result is `aborted` with `failed` | `run` threw | Read the error, fix `run`, and return `CancelledResult` for expected early exits instead of throwing |
| The action never starts | Another action is still active in the queue | Make the active action's `run` resolve, and respect `signal` in its awaits |
| Lint L3 or L4 on the caller | The caller imports a definition or another feature's private file | Export a public hook from the receiving feature's `Public/` and wire it in the page |
| L10 on `routes.ts` / `useNavigation` | Navigation outside `root/`, `pages/` or `_Actions/` | Move it into `beforeRun.prepare`, or expose a callback prop the page wires |
| `run` acts on stale data or callbacks | They were captured in the definition's closure | Pass them in the context given to `useRegisterActions(actions, context)` and read them from `context` in `run` |
| `useRunAction must be used inside <NavigationActionsProvider>` | The caller renders outside `ServiceProviders` | Render it under `app/root/providers/ServiceProviders.tsx` |

See [examples.md](examples.md).

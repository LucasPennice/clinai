---
paths:
  - "apps/mobile/skillin/app/data/**"
  - "apps/mobile/skillin/app/**/_Hooks/**"
  - "apps/mobile/skillin/app/**/_Store/**"
  - "apps/mobile/skillin/app/**/Public/**"
  - "apps/mobile/_shared/infra/internal/**"
---

# Action hooks do not subscribe to state

A hook that **exposes actions** (`open`, `close`, `run`, handlers) never subscribes to reactive state. A subscription re-renders every caller when that state changes, including callers that only fire the action later.

## Split state from actions

- **Action hook**: returns callbacks. It dispatches without selecting, and reads state **inside** the callback when it runs (`useXStoreApi().getState()` for a scoped store, `selector(store.getState())` for Redux).
- **State hook**: a separate `use*` that selects only what the UI paints.

Destructuring the return value does not avoid re-renders: the subscription lives inside the hook.

Services follow this split: `useSnackbar` and `useAlert` return `{ open, close }` and subscribe to nothing; the service Provider is what renders the open state.

Not, because every `useSnackbar()` caller re-renders when the snackbar opens or closes:

```ts
export default function useSnackbar() {
  const isOpen = useSnackbarSelector(snackbarSelectors.getIsOpen);
  const dispatch = useSnackbarDispatch();

  const open = (options: OpenSnackbarOptions) => dispatch(snackbarReducers.open(options));

  return { open, isOpen };
}
```

But actions without a subscription, and a separate hook for the UI that must react:

```ts
export default function useSnackbar() {
  const dispatch = useSnackbarDispatch();

  const open = (options: OpenSnackbarOptions) => dispatch(snackbarReducers.open(options));

  const close = () => dispatch(snackbarReducers.close());

  return { open, close };
}

export const useIsSnackbarOpen = () => useSnackbarSelector(snackbarSelectors.getIsOpen);
```

Reference: `_shared/infra/internal/{snackbar,alert}/_Hooks/use*Controls.ts` (actions only) and `use*Host.ts` (the host that subscribes).

## Stable action bags passed as props

A hook that builds an object of handlers for a memoized tree (list `actions`) keeps **one stable object reference** across renders and routes through a `latest` ref so handlers see current deps.

## When state belongs in the same hook

Only when **every** caller must re-render on that state. If most callers only need actions, split.

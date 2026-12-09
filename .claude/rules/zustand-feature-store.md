---
paths:
  - "apps/mobile/skillin/app/**/_Store/**"
  - "apps/mobile/_shared/**/_Store/**"
  - "apps/mobile/skillin/app/**/store.ts"
  - "apps/mobile/_shared/**/store.ts"
  - "apps/mobile/skillin/app/**/Provider.tsx"
  - "apps/mobile/_shared/**/Provider.tsx"
  - "apps/mobile/skillin/app/**/_Hooks/**"
---

# Feature and component stores

Shape, helpers and lint rules: [Stores](../../docs/client-architecture.md#stores) in `docs/client-architecture.md`. Summary:

- `_Store/` has exactly `store.ts`, `Provider.tsx`, `selectors.ts`, `reducers.ts`, `types.ts`.
- `Provider.tsx` is one call to `createScopedStore(name, createXStore)`, exporting `XProvider`, `useXSelector`, `useXDispatch`, `useXStoreApi`. The instance is born with the Provider and dies with it.
- `store.ts` only creates (`createStore` inside the factory). `reducers.ts` is the only file that assigns to `state` (curried immer mutators). `selectors.ts` only reads.
- No raw `createContext`; values a compound component receives as props use `createCompoundComponentContext`.
- Navigation actions get `dispatch` / `getState` of the mounted instance through the registration context.

```ts
export const lessonCompletionSelectors = {
  getPhase: (state: LessonCompletionState) => state.phase
};
```

```tsx
const phase = useLessonCompletionSelector(lessonCompletionSelectors.getPhase);
```

## Legacy stores

`features/LessonConsumption/store.ts`, `features/SpecificCourse/store.ts`, `features/SkillTree/store.ts` and others are module singletons with exported writers and `…From()` readers. Do not create a store in that shape and do not copy it into new code. New stores use `createScopedStore` from `@sharedLibs/Store/createScopedStore`; never fall back to a module-level store.

## Server data stays out

Server data (courses, lessons, sessions, progress, profile) lives only in the TanStack Query cache. A store holds runtime UI state (active overlay, phase, submitting). Never copy a response into a store.

## Selectors return stable references

Zustand compares selector results with `Object.is`. A selector returning a **new** array or object per call (`.filter().map()`, `?? []`, `{ ... }`) causes an infinite render loop (`getSnapshot should be cached` / `Maximum update depth exceeded`).

- Derived collections are **stored on the state** and **recomputed in the reducers** that change their inputs. The selector reads the field.
- No module-level caches outside the store (`let cachedX`).
- Rebuild helpers live in the owner's `_Utils/`. A **stable empty constant** (`EMPTY_SELECTION`, in `_Constants/`) is the one reference for resets and empty results.
- UI reads with **named selectors** from `selectors.ts`, never an inline `(state) => state.foo`.

```ts
export const xSelectors = {
  getVisibleOptionIds: (state: XState) => state.visibleOptionIds
};
```

## Parameterized selectors own the missing case

A selector keyed by an optional id resolves the missing id **inside** the selector (`undefined` or the shared empty constant). Call sites pass the id straight through: no ternary, no companion selectors like `getMissingSelection`.

```ts
export const xSelectors = {
  getSelectionByQuestionId: (questionId?: string) => (state: XState) =>
    questionId ? state.selectionByQuestionId[questionId] : undefined
};
```

```tsx
const selection = useXSelector(xSelectors.getSelectionByQuestionId(questionId));
```

## Naming

- A value is named by the domain (`session`), not by transport (`cachedSession`).
- Rebuild helpers are named for the fields they produce (`buildVisibleOptionIds`), not `*DerivedState`.

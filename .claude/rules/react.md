---
paths:
  - "apps/mobile/skillin/app/**/*.tsx"
  - "apps/mobile/_shared/**/*.tsx"
  - "apps/mobile/skillin/app/**/_Hooks/**/*.ts"
  - "apps/mobile/_shared/**/_Hooks/**/*.ts"
---

# React conventions

## Components

- Destructure props on the first line of the body: `function Foo(props: FooProps) { const { a, b } = props; … }`.
- Named imports from `react` only (`import { useState, memo } from 'react'`), also in types.
- Export with `memo(Component)` unless the component has no props or relies on context only.
- Props types live in `_Types/` (one per file) or `Public/types.ts` for public props (see `typescript-types-files`).
- Magic numbers and strings in logic (timeouts, multipliers, thresholds) become `SNAKE_CASE` constants in `_Constants/`. Exceptions: `0` / `1` / `-1` and enum members. Padding, gap, margin and radius may stay literal.
- `height` and `minHeight` take a named `SNAKE_CASE` constant (`MARK_BUTTON_MIN_HEIGHT`), never a literal; prefer an existing constant.
- Variant props use the component's enum (`ButtonVariant.PRIMARY`), never a raw string.
- Copy comes from `getTranslations`, called at module level outside the component body (see `i18n-never-change-existing` for editing keys).

## Views

Full list: [Feature views](../../docs/client-architecture.md#feature-views) and [Components](../../docs/client-architecture.md#components) in `docs/client-architecture.md`.

- Feature views (`_Element/**` and the root component in `Public/`): no `useEffect`; the effect goes to a named hook in `_Hooks/` (`useCelebrationTimer`). At most one `dispatch` per function, never inside a conditional; sequences go to a named hook. `useState`, local handlers and calculations are fine.
- Component views are stricter: no `useState` / `useReducer` / `useEffect`, every `on*` prop comes from the component's logic hook or compound context, no local functions. The assembled `Public/<Component>.tsx` calls no hooks.
- No raw `createContext`: `createScopedStore` or `createCompoundComponentContext`.
- `routes.ts` and `useNavigation` only in `root/`, `pages/` and a feature's `_Actions/`. Elsewhere, expose a callback prop.

## Layout and hosts

- Layout uses `@skillin/mobile-shared/components/Layout/Public/*`; see `layout-hierarchy`.
- Tappable UI is `Button`; see `no-pressable`.
- A component that accepts `style` (`Button`, `Placeholder`, `Text`) gets its layout, size and spacing **on it**. Do not wrap it in a `Box` / `Wrapper` / `Container` whose only job is flex, width, margin or padding. Inner primitives are fine for content structure (icon well, text column).

Not:

```tsx
<Wrapper style={styles.action}>
  <Button onPress={handlePress}>…</Button>
</Wrapper>
```

But:

```tsx
<Button style={styles.action} onPress={handlePress}>…</Button>
```

## Conditional rendering

- A branch that renders nothing otherwise → `{cond && <X />}`.
- Both branches render UI and are mutually exclusive → one ternary.

## Styling

Theme rules: [Theme](../../docs/client-architecture.md#theme) in `docs/client-architecture.md`.

- Unistyles `StyleSheet.create` sits at the bottom of the same `.tsx`, imported from `react-native-unistyles`. No NativeWind/Tailwind/`className`, no `styles.ts`.
- A file that still imports a `styles.ts` moves that component's styles into its `.tsx` in the same change, and `styles.ts` is deleted once nothing imports it.
- Inline styles only for one-off values that cannot live in `StyleSheet` (`paddingTop: insets.top`).
- Colors come from `theme` inside `StyleSheet.create((theme) => …)`. A third-party `color` prop reads the theme in a small leaf (`useTheme()` from `_shared/theme` once it exists; today `useUnistyles().theme`).
- Never import color, shadow or spacing values from `@mobile/theme/*` outside `root/`. Non-style tokens (animation springs in `@mobile/theme/animations.constants`) are imported directly.
- The theme is never React state or a per-component prop. Variations use Unistyles `variants` / `compoundVariants`.

## Performance

- React Compiler is on (`reactCompiler: true` in `app.config.ts`): no `useCallback` / `useMemo` unless there is a documented reason.
- Dependency arrays never list `useRef` handles, `dispatch`, `theme` (or values read from it), Reanimated `SharedValue`s (or what `.get()` returns).
- Shared values are read with `.get()` and written with `.set()`, never `.value`: the compiler cannot follow `.value` (lint `skillin/no-shared-value-property`, autofixes).
- Never read `ref.current` while rendering (lint `react-hooks/refs`). A value a worklet reads is a shared value; a value that must re-render is state. Never an effect to copy one into the other.
- A subscription effect that needs the latest prop callback calls it through `useEffectEvent`, not a "latest" ref. Not inside a Skia `<Canvas>`: its reconciler has no `useEffectEvent`, so call the hook in the component that renders the canvas and pass the result down.
- A gesture callback never captures a ref. Take positions from the gesture event (`absoluteX - x`) and sizes from `onLayout` into a shared value.
- State, render vs handler: a value that paints → a selector hook in the body. A value only a handler needs → read it inside the handler (`useXStoreApi().getState()`, `selector(store.getState())` for Redux), so the component does not subscribe. `getState()` in the body never paints UI.

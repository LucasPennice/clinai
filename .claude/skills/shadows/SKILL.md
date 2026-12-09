---
name: shadows
description: React Native drop shadow patterns for apps/mobile — Figma-to-style mapping, iOS/Android gotchas, shared shadow presets. Use when adding or fixing shadows, drop shadow, elevation, box shadow, Figma blur/spread, floating buttons, cards, sheets, or when a shadow is missing, clipped, or looks wrong.
---

# Shadows (React Native — mobile)

Apply shadows in `apps/mobile` with React Native `ViewStyle` shadow props. RN has no CSS `box-shadow`; iOS and Android behave differently. Style with `StyleSheet.create((theme) => …)` from `react-native-unistyles`.

## Critical rules

1. **Shadow + opaque background on the same view.** On iOS a view without an opaque `backgroundColor` renders no shadow. Put `backgroundColor: theme.gray[0]` (or the right surface token) on the node that carries the shadow.
2. **Never shadow a transparent wrapper.** Shadow on a parent while the visible background lives on a child = invisible shadow.
3. **`overflow: 'hidden'` clips the shadow.** Put the shadow on an outer view; keep `overflow: 'hidden'` on an inner child only.
4. **Reuse a preset before inventing values.** Presets light, medium and heavy (`ViewStyle`, with `elevation` for Android) are theme tokens read inside `StyleSheet.create((theme) => …)`. Read them as `theme.shadow.light`, `theme.shadow.medium` and `theme.shadow.heavy` (defined in `apps/mobile/skillin/app/theme/tokens.ts`).
5. **Declare one-off shadow constants outside components** (`SNAKE_CASE`, in the owner's `_Constants/`), `as const`.

## Figma → React Native

| Figma | RN property | Notes |
|-------|-------------|-------|
| X | `shadowOffset.width` | |
| Y | `shadowOffset.height` | |
| Blur | `shadowRadius` | Use the Figma blur value directly |
| Color + opacity | `shadowColor` + `shadowOpacity` | `#000000` + `0.08` for 8% black |
| Spread | — | Not supported. Approximate with a slightly larger `shadowRadius` |
| — | `elevation` | Android only; `2`–`4` subtle, `8`–`16` prominent |

```typescript
export const EXAMPLE_SHADOW = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.08,
  shadowRadius: 9.6,
  elevation: 3
} as const;
```

## Where to apply it

### `Button` (`@skillin/mobile-shared/components/Button/Public/Button`)

`Button` takes a single `style`, applied to the pressable container. Put the shadow and an opaque `backgroundColor` in that `style`:

```tsx
<Button style={styles.button} onPress={handlePress} />
```

(`_shared/components/RowAction/Public/RowAction.tsx`, `_shared/components/SquareAction/Public/SquareAction.tsx`; their `styles.button` carries `backgroundColor: theme.gray[0]` and `...theme.shadow.medium`.) `ButtonVariant.GHOST` has a transparent background: add one before shadowing it.

### Shadow + clipped content

```tsx
const styles = StyleSheet.create((theme) => ({
  outer: {
    borderRadius: 24,
    backgroundColor: theme.gray[0],
    ...theme.shadow.medium
  },
  inner: {
    borderRadius: 24,
    overflow: 'hidden'
  }
}));

<Container style={styles.outer}>
  <Container style={styles.inner}>{children}</Container>
</Container>
```

## Checklist before finishing

- [ ] Shadowed view has an opaque themed `backgroundColor` on the same node
- [ ] No `overflow: 'hidden'` on the shadowed node
- [ ] Preset reused, or Figma values mapped (`shadowRadius` ≈ blur, `shadowOpacity` = opacity fraction)
- [ ] `elevation` set for Android
- [ ] Verified in light and dark theme

## References in this repo

| File | Use case |
|------|----------|
| `app/theme/tokens.ts` → `theme.shadow.light` / `medium` / `heavy` | Shared presets (`RowAction`, `SquareAction`, `Select` sheet) |
| `_shared/components/Alert/_Element/styles.ts` | Prominent modal: `shadowRadius` 28, opacity 0.22, offset y 14, elevation 16 |
| `_shared/components/Snackbar/_Element/styles.ts` | Floating toast: `shadowRadius` 18, opacity 0.14, offset y 8, elevation 8 |
| `app/features/Paywall/_Element/PackageOption.tsx` | Tinted halo: `shadowColor: theme.brand[500]`, `shadowRadius` 3, opacity 0.15 |
| `_shared/components/Input/_Constants/constants.ts` → `INPUT_HALO` | Focus halo with animated opacity (`INPUT_HALO_OPACITY`) |

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| The shadow is missing on iOS | The shadowed node has no opaque `backgroundColor`, or the shadow sits on a transparent wrapper while the background lives on a child | Put the shadow and an opaque surface token (`backgroundColor: theme.gray[0]`) on the same node |
| The shadow is clipped at the edges | `overflow: 'hidden'` is on the shadowed node | Move the shadow to an outer view and keep `overflow: 'hidden'` on an inner child, as in Shadow + clipped content |
| The shadow shows on iOS but not on Android | The node has no `elevation`, the Android-only shadow prop | Add `elevation` (`2`–`4` subtle, `8`–`16` prominent), or spread a `theme.shadow.*` preset, which includes it |
| Lint L19 on an `@mobile/theme/*` import | Theme value imported outside `root/` | Read the shadow from `theme.shadow.*` inside `StyleSheet.create((theme) => …)` |

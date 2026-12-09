---
name: mobile-visual-patterns
description: Visual grammar heuristics for apps/mobile UI — spacing, radius, heights, surface/border pairings and text color defaults derived from the Unistyles code. Use when implementing or polishing mobile UI, matching Figma without Dev Mode, choosing border radius/gap/padding/height, pairing backgrounds with borders, or when generated UI looks off-spec on spacing and surfaces.
---

# Mobile visual patterns

Priors for the visual language of `apps/mobile`, distilled from frequency counts of `StyleSheet.create` values across `_shared/components/`, `app/components/` and `app/features/`.

## Priority

1. **Explicit Figma / handoff / spec numbers win** over every heuristic below.
2. Prefer an **existing sibling** in the same feature or component family over inventing values.
3. If neither exists, use the scales below. Do not invent one-off values (`borderRadius: 13`, `gap: 7`) unless the spec requires them.
4. Colors are always **theme tokens** from `theme` inside `StyleSheet.create((theme) => …)` (`theme.gray[0]`, `theme.brand[600]`, …); both themes live in `app/theme/colors.ts`. Hex only inside the shared tokens (`app/theme/tokens.ts`). Values from `app/theme/` are imported only by `root/`; code reads `theme.tone.*`, `theme.shadow.*`, `theme.spacing.screen` and `theme.motion.overlaySpring`.

## Dominant scales (prefer these)

| Dimension | Prefer (most → least) | Avoid inventing |
|-----------|------------------------|-----------------|
| `gap` | `12`, `8`, `4`, `10`, `16`, `6` | Odd values outside this set |
| `paddingHorizontal` | `16`, `24`, `14`, `18`, `12` | Random values unless matching a sibling |
| `paddingVertical` | `32` (screen sections), `8`, `12`, `16`, `10` | |
| `borderRadius` | `16`, `12`, `14`, `20`, `32` (modals); `9999` for pills, avatars, tracks | One-off radii |
| Control height | `52` (buttons, alert actions), `56` (`INPUT_HEIGHT`), `50` (circular button) | Arbitrary mid values |
| `borderWidth` | `1`; `2` for selected / emphasized | |

## Surface + border (IF → THEN)

| Surface intent | Background | Border (if any) |
|----------------|------------|-----------------|
| Screen / card / sheet / modal shell | `theme.gray[0]` | Usually none; cards often `1` + `theme.gray[100]` or `[200]` |
| Soft fill (tertiary button, chip, input well) | `theme.gray[100]` or `[200]` | None |
| Secondary button, outlined chip | `theme.gray[0]` | `1` + `theme.gray[200]` |
| Dividers, separators | — | `theme.gray[200]` |
| Selected option | `theme.brand[0]` | `theme.brand[500]`, often `2` |
| CTA fill | `theme.brand[600]` | — |
| Success / warning / danger surfaces | `theme.tone.*Surface` | `theme.tone.*Border` |

Do not apply one border color globally: pick it from the surface intent.

## Canonical components

| Family | File | Values |
|--------|------|--------|
| Buttons | `_shared/components/Button/Public/Button.tsx` | height `52`, radius `12`/`14`, `PRIMARY` = `brand[600]`, `SECONDARY` = `gray[0]` + `gray[200]` border, `TERTIARY` = `gray[100]` |
| Inputs | `_shared/components/Input/_Constants/constants.ts` | `INPUT_HEIGHT` `56`, `INPUT_RADIUS` `14`, `paddingHorizontal` `18` |
| Modal / alert | `_shared/components/Alert/Public/Alert.tsx` | radius `32`, padding `24`, action height `52`, pill radius `9999` |
| Toast | `_shared/components/Snackbar/Public/Snackbar.tsx` | padding `14`, success / warning / danger via `theme.tone` |
| Tappable row / card | `_shared/components/RowAction/_Element/styles.ts` | `gray[0]`, radius `16`, `1` + `gray[100]` border, padding `16`, gap `12` |

## Typography + text color

- Use the `variant` prop of `@skillin/mobile-shared/components/Text/Public/Text` with `TextVariant` (`SIZE_16_SEMIBOLD`, …). Do not invent font sizes.
- Default `Text` color is `theme.gray[700]`. Dominant overrides: `gray[900]` (titles, body), `gray[600]` (secondary), `gray[500]` (hints), `brand[600]` (links, emphasis).
- On `brand[600]` or dark fills: `theme.gray[0]`.

## Anti-patterns

- Spacing outside the dominant scales when no spec exists.
- `gray[0]` surface plus a random `brand` border for neutral chrome.
- Hardcoded hex instead of theme tokens.
- Copying Dev Mode absolute layout (fixed left/top) instead of flex + `gap`.
- Treating the histogram mode as law when a local sibling clearly uses another value.

## Workflow

1. Read any provided spec / Figma measurements.
2. Find 1–2 sibling components in the same feature or component family.
3. Fill gaps with the tables above.
4. Run the checklist.

## Checklist

- [ ] Heights / radius / gap / padding from spec, sibling, or dominant scale
- [ ] Background and border pairing matches surface intent
- [ ] Colors are theme tokens; looks right in light and dark
- [ ] Typography via `TextVariant`, text color from the scale above
- [ ] No one-off magic numbers without a written reason (spec or sibling)

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| Generated UI looks off-spec on spacing, radius or height | One-off values (`borderRadius: 13`, `gap: 7`) instead of the spec, a sibling or the dominant scales | Take each value from the spec, else a sibling in the same feature, else the Dominant scales table |
| A color looks right in the light theme but wrong in dark | A hardcoded hex instead of a theme token | Replace it with a `theme` token inside `StyleSheet.create((theme) => …)` (both themes live in `app/theme/colors.ts`) |
| Neutral chrome (card, chip, row) reads as selected | A `gray[0]` surface with a `brand` border, which the Surface + border table reserves for the selected option | Pick the border from the Surface + border table: `theme.gray[100]` / `[200]` for cards and outlined chips, `theme.brand[500]` only for a selected option |
| Lint L19 on an `@mobile/theme/*` import | Color, shadow or spacing value imported outside `root/` | Use the theme token; if none exists, ask before adding it to `app/theme/tokens.ts` |

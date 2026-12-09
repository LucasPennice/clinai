---
paths:
  - "apps/mobile/skillin/app/**/*.tsx"
  - "apps/mobile/_shared/**/*.tsx"
  - "apps/mobile/skillin/app/**/_Constants/**"
  - "apps/mobile/_shared/**/_Constants/**"
  - "apps/mobile/skillin/app/**/constants.ts"
  - "apps/mobile/_shared/**/constants.ts"
  - "apps/mobile/skillin/app/theme/**"
---

# Mobile shadows

Shadows are theme tokens read through Unistyles inside `StyleSheet.create((theme) => …)` ([Theme](../../docs/client-architecture.md#theme) in `docs/client-architecture.md`). Pick the closest preset: light, medium or heavy.

Write no shadow props by hand (`shadowColor`, `shadowOpacity`, `shadowRadius`, `shadowOffset`, `elevation`) in components, `StyleSheet.create` or `_Constants/`.

Apply the preset on the node that has the opaque background.

## Where the presets live

The presets are defined in `apps/mobile/skillin/app/theme/tokens.ts`, merged into the Unistyles theme by `app/root/unistyles.ts`, and read as `theme.shadow.light`, `theme.shadow.medium` and `theme.shadow.heavy`. Nothing outside `root/` imports `@mobile/theme/*`.

Hand-written shadow props that match no preset (Alert, Snackbar, `features/Paywall` package option) are legacy: when you touch one, move it to the closest preset or ask before adding a new token.

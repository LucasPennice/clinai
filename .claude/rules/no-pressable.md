---
paths:
  - "apps/mobile/skillin/app/**/*.tsx"
  - "apps/mobile/_shared/**/*.tsx"
---

# Buttons, not Pressable

Tappable elements in screens, features and shared UI use `Button` (`@skillin/mobile-shared/components/Button/Public/Button`), or `DepthButton` when the filled/primary control needs depth. Rows, options, chips and cards that react to press are a `Button` with the custom chrome in `style`.

```tsx
// ❌
<Pressable onPress={onPress} style={styles.row}>
  <Text>{label}</Text>
</Pressable>

// ✅
<Button onPress={onPress} style={styles.row}>
  <Text>{label}</Text>
</Button>
```

`Pressable` stays inside the primitives that implement `Button` / `DepthButton`.

---
paths:
  - "apps/mobile/skillin/app/**/*.{ts,tsx}"
  - "apps/mobile/_shared/**/*.{ts,tsx}"
---

# Native libs: critical rules

Details live in the skills `animations`, `gestures` and `multithreading`; read the matching one before non-trivial work.

- **Reanimated 4 / worklets**: `scheduleOnRN` / `scheduleOnUI` from `react-native-worklets` run non-worklet code from gesture or animation callbacks (`features/VideoPlayer/_Element/Scrubber.tsx`).
- **Gestures**: `Gesture` / `GestureDetector` from `react-native-gesture-handler`; `GestureHandlerRootView` wraps the app root (`app/root/App.tsx`).
- **Scrollables**: `ScrollView` / `FlatList` import from `react-native-gesture-handler`.

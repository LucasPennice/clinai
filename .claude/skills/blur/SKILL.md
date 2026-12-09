---
name: blur
description: Expo BlurView patterns for apps/mobile — iOS vs Android (BlurTargetView, blurTarget, blurMethod), the app-level BlurTargetProvider and local targets, wash overlays over blur. Use when adding or fixing blur, BlurView, frosted glass, expo-blur, BlurTargetView, alert or modal backdrops, or when blur works on iOS but not Android.
---

# Blur (expo-blur)

Backdrop blur in `apps/mobile` uses `expo-blur`. **iOS and Android are different APIs**: a translucent background alone is not frosted glass on Android. Docs: [Expo BlurView](https://docs.expo.dev/versions/latest/sdk/blur-view/). The liquid-glass look is a separate component (`_shared/components/GlassView`, `expo-glass-effect`).

## Critical rules

1. iOS blurs what is behind natively: `BlurView` with `tint` and `intensity` is enough.
2. Android needs `blurTarget` (a ref to a `BlurTargetView` that contains what should be blurred) and `blurMethod`. Without them it falls back to a translucent view (`blurMethod` defaults to `'none'`). Use `ANDROID_BLUR_METHOD = 'dimezisBlurView'` (works on every API level; `dimezisBlurViewSdk31Plus` blurs only on Android 12+).
3. The `BlurView` is a **sibling outside** its `BlurTargetView`, never a descendant.
4. An opaque background on the same surface hides the Android blur. Keep the container transparent and tint through `BlurView` plus a translucent wash child.
5. `borderRadius` on a `BlurView` needs `overflow: 'hidden'`.
6. Blur intensity, wash color and `ANDROID_BLUR_METHOD` are named constants in the owner's `_Constants/` (legacy reference: `_shared/components/PresenceModal/_Constants/constants.ts`: `OVERLAY_BLUR_INTENSITY`, `OVERLAY_BLUR_WASH`, `ANDROID_BLUR_METHOD`).

## Two kinds of target

**App-level target** for overlays that blur the whole app. The `blurTarget` service (`_shared/infra/internal/blurTarget/Public/`) has three parts:

- `BlurTargetProvider` owns the ref; `app/root/providers/ServiceProviders.tsx` mounts it outermost.
- `BlurTarget` wraps the navigator in the shared `BlurTargetView` (`app/root/providers/AppContent.tsx`).
- `useBlurTarget()` returns the ref for overlay hosts, which render as siblings outside `BlurTarget`.

```tsx
const blurTarget = useBlurTarget();

<Alert {...content} blurTarget={blurTarget} />
```

References: `_shared/infra/internal/alert/_Element/AlertHost.tsx`, `_shared/infra/internal/networkStatus/_Element/NetworkStatusHost.tsx`. A new global overlay is a service under `_shared/infra/internal/` whose provider mounts in `ServiceProviders`, inside `BlurTargetProvider`, so its host renders outside `BlurTarget` and can read the target.

**Local target** for a blur over part of a screen. The screen owns a `useRef<View>` and a `BlurTargetView` around the content to blur, and renders the `BlurView` as its sibling:

```tsx
<BlurTargetView ref={blurTargetRef} style={{ height: treeHeight }}>
  <SkillTree tree={tree} onNodePress={handleNodePress} />
</BlurTargetView>

<EnrollGateOverlay blurTarget={blurTargetRef} ... />
```

References: `features/SpecificCourse/_Element/LessonsPath/LessonsPath.tsx` with `EnrollGateOverlay.tsx`, and `ProgressSection.tsx`.

## BlurView with a wash

```tsx
<BlurView
  intensity={OVERLAY_BLUR_INTENSITY}
  tint="dark"
  blurTarget={blurTarget}
  blurMethod={ANDROID_BLUR_METHOD}
  style={styles.blur}
>
  <Box pointerEvents="none" style={styles.wash} />
  {children}
</BlurView>
```

The wash is a translucent child (`rgba(...)` constant or `withAlpha(theme..., alpha)`); raise its opacity on Android if blur reads weaker. Reference: `_shared/components/PresenceModal/Public/PresenceModal.tsx`.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| Android shows a flat translucent view instead of blur | `blurTarget` is null or not attached to a mounted `BlurTargetView` (`useBlurTarget()` throws outside `BlurTargetProvider`) | Pass a non-null ref attached to a mounted `BlurTargetView`: `useBlurTarget()` from `@skillin/mobile-shared/infra/internal/blurTarget/Public/useBlurTarget`, or a local `useRef<View>` |
| Android shows a flat translucent view, `blurTarget` is set | `blurMethod` is missing (defaults to `'none'`), or is `dimezisBlurViewSdk31Plus` on Android 11 or lower | Pass `blurMethod={ANDROID_BLUR_METHOD}` (`'dimezisBlurView'`) |
| Android blur missing although target and method are set | The `BlurView` is inside the `BlurTargetView` it blurs | Render the `BlurView` as a sibling outside its `BlurTargetView` |
| Android shows a solid color instead of blur | An opaque `backgroundColor` on the `BlurView` or its parent hides the blur | Remove it; tint through `tint` and a translucent wash child |
| Blur flat on Android inside a React Native `Modal` window (as in `PresenceModal`) | The `BlurView` in the `Modal` did not receive the shared `blurTarget` prop | Pass the shared `blurTarget` as a prop and check it on an Android device |
| Blur shows an empty background | The target's content mounts after the `BlurView` renders (late-mounting lists) | Mount the target's content before rendering the `BlurView` |
| Rounded `BlurView` corners are not clipped | `borderRadius` without `overflow: 'hidden'` | Add `overflow: 'hidden'` to the `BlurView` style |
| A new overlay cannot read the app-level target | It renders outside `BlurTargetProvider` | Mount its provider in `app/root/providers/ServiceProviders.tsx`, inside `BlurTargetProvider` and outside `BlurTarget` |

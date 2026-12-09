---
name: run-mobile
description: Build, run, or debug the Skillin mobile app (apps/mobile) on an iOS simulator or Android emulator. Use before `npm run dev`, `expo run:ios`/`run:android`, Metro start, simulator or emulator boot, login in the app, Maestro flows, or native debugging (lldb).
---

# Run the Skillin mobile app

Every step runs in the main thread, where the user can watch it. The run is done when the app shows the screen you need on the simulator.

The dev build is the **release tier** app: bundle id `com.skillin.app.release`, name "Skillin Release", scheme `skillinrelease`, dev-client scheme `exp+skillin-release`. The production tier (`com.skillin2.app`) only comes from the EAS profile `production:store`; local builds never produce it.

## 1. Build and run

From `apps/mobile/skillin`:

| Goal | Command |
|---|---|
| iOS dev build + Metro on 8082 | `npm run dev` (`rm -rf .expo`, then `expo run:ios --port 8082 --device 'iPhone 14'`) |
| Same on another simulator | `npx expo run:ios --port 8082 --device <udid>` |
| Android | `npm run android` (`expo run:android`; generates `android/`) |
| Metro only | `npm start` (`expo start`) |

- Run builds with `run_in_background`; the build is done when the command exits 0, and the Debug app is then running against Metro. `npm run dev` expects a simulator named `iPhone 14`; boot it with argent `boot-device` first.
- Fresh checkout or worktree: `npm ci` at the repo root, and `apps/mobile/skillin/.env` (gitignored; names in `.env.example`: `EXPO_PUBLIC_SENTRY_DSN`, `EXPO_PUBLIC_REVENUECAT_IOS_API_KEY`, `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY`, `EXPO_PUBLIC_USE_REMOTE_BACKEND`) copied from the main checkout.
- Backend: with `EXPO_PUBLIC_USE_REMOTE_BACKEND=true` the app targets the **dev** Supabase project; without it, local Supabase at `127.0.0.1:54321` (`apps/mobile/_shared/infra/external/environment/environment.ts`). Keep it `true` unless you run Supabase locally.
- Sentry is off in dev builds (`isSentryEnabled` needs `!__DEV__` and the production environment).
- Native-code changes need a rebuild; JS changes hot-reload through Metro.

## 2. Log in

Maestro flows start from `helpers/app/launchApp.yaml` (relaunch with cleared state) and `helpers/app/login.yaml` (signs in with `E2E_EMAIL` / `E2E_PASSWORD`). Run them with the Maestro MCP `run` (`files`, `device_id` from Maestro `list_devices`, `env` with the two variables). Done when the run passes and `student-home-screen` is visible.

- Flows live in `apps/mobile/skillin/e2e/Maestro` (`config.yaml` excludes the `helper` tag); every flow targets `appId: com.skillin.app.release`; the `seed:<name>` tags name the account state a flow expects.

## 3. Native debugging

- `lldb`: launch the app first, then attach by PID (`ps -axo pid,command | grep "<udid>/data/Containers/Bundle"`). `lldb --waitfor` blocks argent `launch-app`, which aborts after ~2.5 min.
- Detach with `process detach` before ending lldb.
- Debug builds expose the JS debugger: use argent `debugger-connect` on port 8082.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `npm run dev` cannot find a simulator named `iPhone 14` | The script runs `expo run:ios --device 'iPhone 14'` | Boot the `iPhone 14` simulator with argent `boot-device` first; if there is none, run `npx expo run:ios --port 8082 --device <udid>` on another simulator |
| `check-ios-folder` / `check-android-folder` fails with "ERROR: Delete /apps/mobile/skillin/ios folder to continue" (or the `android` one) | `ios/` and `android/` are generated and gitignored, and the checks fail when they exist | Run `npm run clean` from `apps/mobile`, which removes both |
| The Android app does not reach Metro after an emulator restart | The port mapping is lost on every emulator restart | Run `adb reverse tcp:8082 tcp:8082` |
| A relaunched iOS app is not connected to Metro | The relaunched dev client is not pointed at Metro on 8082 | Re-point it: `xcrun simctl openurl <udid> "exp+skillin-release://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8082"` |
| Every argent `launch-app` / `open-url` hangs as a stuck `simctl launch` / `openurl` | lldb was killed while attached, which kills the app and wedges the simulator | Kill those `simctl` processes for your udid, then run argent `boot-device` with `force: true` |
| The Maestro helpers `helpers/app/launchApp.yaml` and `helpers/app/login.yaml` are missing | The branch lacks the e2e auth work (`origin/SKL-375-maestro-e2e-dev-database-seeds` has them) | Check `apps/mobile/skillin/e2e/Maestro/helpers/app/` first; if they are missing, sign in by hand through the UI |

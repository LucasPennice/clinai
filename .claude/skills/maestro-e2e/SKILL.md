---
name: maestro-e2e
description: Maestro e2e flows for apps/mobile under apps/mobile/skillin/e2e/Maestro. Use when creating, editing or running a Maestro flow, adding the testIDs a flow needs, or when a flow cannot find an element or reach the app.
---

# Maestro e2e (mobile)

Flows drive the dev build of the **release tier** app (`appId: com.skillin.app.release`; build, Metro and login steps are in the `run-mobile` skill). A feature or bugfix that changes a user flow adds or updates its flow (`no-tests` rule). A flow is done when it passes twice in a row on a fresh launch.

## Layout

```text
apps/mobile/skillin/e2e/Maestro/
  config.yaml            excludeTags: [helper]
  <Name>.yaml            scenarios (Onboarding_SignOut.yaml, switch_email.yaml)
  flows/<Area>/*.yaml    scenarios by area (flows/Home/complete_lesson.yaml)
  helpers/app/*.yaml     reusable steps, tagged `helper`
```

- Every scenario starts with `appId: com.skillin.app.release`.
- A helper has `tags: [helper]` and is only reached through `runFlow`, never run on its own.
- `tags: [seed:<name>]` names the account state a flow expects (`seed:onboarding-pending`, `seed:onboarding-done`).
- The flows reference helpers `helpers/app/launchApp.yaml` and `helpers/app/login.yaml` (login signs in with `E2E_EMAIL` and `E2E_PASSWORD`). Check they exist before relying on them; the e2e auth work that adds them is on `origin/SKL-375-maestro-e2e-dev-database-seeds`.

## Rules

1. Target elements by `testID` (`tapOn: { id: ... }`, `extendedWaitUntil: { visible: { id: ... } }`), not by copy: text comes from `@skillin/i18n` and changes.
2. Add the `testID` to the component the flow needs (`login-submit-button` in `pages/Login.tsx`, `sign-out-button` in `components/SignOutButton`). Name: kebab-case, screen or action first.
3. Start each scenario from a known state: `launchApp` with `stopApp: true`, or the `launchApp` helper. Avoid `clearState` unless the flow needs a logged-out app.
4. Wait with `extendedWaitUntil` and a timeout (`30000` for cold screens, `60000` after login or network), never fixed sleeps. `waitForAnimationToEnd` before tapping animated screens.
5. A target that matches one of several screens takes alternation: `id: "onboarding-tree-screen|student-home-screen|lesson-consumption-screen"`.
6. Skia-drawn nodes (the skill tree) have no accessibility element: tap by `point: 50%,30%` after the screen is ready (`helpers/app/completeHomeLesson.yaml`).
7. Helpers call no `launchApp`; the scenario owns the launch.

## Run

One flow while writing it: the Maestro MCP `list_devices`, then `run` with `files` (or `dir` with `exclude_tags: ["helper"]`), the `device_id`, and `env` for `E2E_EMAIL` / `E2E_PASSWORD`; `inspect_screen` shows the ids on screen.

The whole suite before a push runs against local Supabase on 4 simulators:

| Command (repo root) | Does |
|---|---|
| `npm run mobile:e2e:local:build` | Release build pointed at local Supabase (rebuild after JS or native changes) |
| `npm run mobile:e2e:local:run` | Seeds the local DB per flow and runs every flow, 4 at a time |
| `npm run mobile:e2e:local:run -- Home/ Auth/login` | Only the flows whose path contains one of the filters |

- The runner creates its own simulators (`Skillin E2E 1` … `Skillin E2E 4`, iOS 26, no Apple Account). Each gets its own personas (`e2e-onboarding-done-s2@…`), so flows of the same seed run side by side. Seeds marked `exclusive` (they pause every onboarding or share one email) run last, alone, on the first simulator.
- `--shards N` changes the simulator count; `E2E_DB=dev` targets the dev database and needs a build made with `E2E_DB=dev`. The runner refuses a build made for the other backend.
- On local it uploads a 15-second test video to the `e2e` Storage bucket and gives it to lessons with no video.
- On local it checks that the edge functions accept a user token. After `supabase start` they do not (no `JWT_ISSUER`), so the runner serves them with `JWT_ISSUER` in the background and leaves them running.
- `git push` runs the build and the suite through `.husky/pre-push` when the pushed commits touch `apps/mobile/`, `apps/_shared/` or `packages/`. It needs local Supabase running and no uncommitted changes in those folders; `git push --no-verify` skips it once.
- Flows whose seed confirms an email need local auth to require confirmation. `supabase/config.toml` keeps `enable_confirmations = false` because the Postman suite registers users through `/auth/register`, which returns no session while confirmation is pending. Start the stack with `SUPABASE_AUTH_EMAIL_ENABLE_CONFIRMATIONS=true npx supabase start` to run them; otherwise the runner skips them. That stack fails the Postman register requests; `npm run test:api:local` detects it and restarts Supabase with `supabase/config.toml` first.
- Each attempt logs to `$TMPDIR/skillin-e2e/<run>/<flow>.<attempt>.log`, with Maestro screenshots beside it; the summary lists the failed flows with their log.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| A flow cannot find an element by `id` | The `testID` is not on the rendered component, or the build is not current (native changes need a rebuild, JS hot-reloads through Metro) | Check the ids with Maestro MCP `inspect_screen`, add the `testID` to the rendered component, and rebuild (`npm run dev` from `apps/mobile`) when the change is native |
| A flow breaks after a copy change | It targets text, which comes from `@skillin/i18n` and changes | Target the element by `testID` (`tapOn: { id: ... }`) |
| A skill-tree node cannot be tapped by `id` or text | Skia-drawn nodes have no accessibility element | Once the screen is ready, tap by `point: 50%,30%` as `helpers/app/completeHomeLesson.yaml` does |
| `helpers/app/login.yaml` does not sign in | `E2E_EMAIL` / `E2E_PASSWORD` were not passed to the run | Pass both in `env` on the Maestro MCP `run` call |
| `mobile:e2e:local:build` fails in `pod install` with `Unicode Normalization not appropriate for ASCII-8BIT` | CocoaPods needs a UTF-8 locale | `build-ios.mjs` sets `LANG`; when running `expo run:ios` by hand, prefix `LANG=en_US.UTF-8` |
| A lesson flow fails on `lesson-consumption-screen` and the lesson says "Video is still processing" | The lesson has no `video_url` | On local the runner fills it; on dev, check the lesson's video |
| Every flow lands on the login screen and `/functions/v1/users/me` answers 401 | The edge functions run without `JWT_ISSUER`, so they reject the tokens GoTrue signs with the public API URL | `npm run mobile:e2e:local:run` serves them with it; by hand, `npx supabase functions serve --env-file <file with JWT_ISSUER=http://127.0.0.1:54321/auth/v1>` |
| An "Apple Account Verification" alert covers the app | The simulator is signed in to an Apple Account | Run the suite on the runner's `Skillin E2E N` simulators, or sign the simulator out in Settings › Apple Account |
| A tap lands before the screen is ready, or the flow passes only on some runs | Fixed sleeps, or a tap on a screen that is still animating | Wait with `extendedWaitUntil` and a timeout (`30000` for cold screens, `60000` after login or network), and add `waitForAnimationToEnd` before the tap |

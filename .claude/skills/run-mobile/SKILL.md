---
name: run-mobile
description: Build, run, or debug the ClinAI app (apps/mobile/clinai, Expo with React Native Web) on an iOS simulator or in Chromium, together with the local backend. Use before `expo start`, `expo run:ios`, the web build, Metro start, simulator boot, login in the app, Maestro flows, Argent checks, or native debugging (lldb).
---

# Run the ClinAI app

One Expo app serves both roles (ADR 0002): the patient on iOS and web, the doctor on desktop web (M1–M5). Every step runs in the main thread, where the user can watch it. The run is done when the app shows the screen you need on the simulator or in Chromium.

The Expo project lives in `apps/mobile/clinai` (Expo SDK 58, bundle id `com.lucaspennice.clinai`, scheme `clinai://`). It talks to `EXPO_PUBLIC_API_URL`, `http://localhost:3000` by default: keep `localhost`, not `127.0.0.1`, so the web app (`http://localhost:8081`) and the API are the same site and the `SameSite=Strict` refresh cookie travels.

## 1. Backend

The app always talks to the local API, which talks to local Postgres and Redis and to the mocks:

| Goal | Command (repo root) |
|---|---|
| Postgres + Redis | `npm run infra:up` (`docker compose up -d --wait`); `npm run infra:down` stops them |
| API server | `npm run dev:server --workspace=@clinai/backend` |
| Worker (BullMQ jobs: appointment webhooks) | `npm run dev:worker --workspace=@clinai/backend` |

- Fresh checkout or worktree: `npm ci` at the repo root and `.env` copied from `.env.example` (gitignored). Secrets never go in the repo: it is public.
- Mocks (HCE, appointments, Anthropic-compatible endpoint): `npm run mocks:start` on `http://127.0.0.1:4010`; emit an appointment webhook by hand with `npm run mocks:webhook -- appointment.created turno-1006`. See `services/mocks/README.md`.
- MedGemma (`services/medgemma`, mock by default): `npm run medgemma:start` on `http://127.0.0.1:8001`. Needs `uv`; see `services/medgemma/README.md`.
- Database: `npm run infra:up`, then `npm run db:setup` drops the schema, applies the Drizzle migrations in `apps/api/drizzle` and loads the seed (`apps/api/scripts/seedData.ts`). Every seed account uses `SEED_PASSWORD` from `.env`.
- The Postman runner (`npm run test:api:local`) starts Postgres, the seed and the services.

## 2. Build and run the app

From `apps/mobile/clinai` (or `npm run <script> -w @clinai/mobile` from the root):

| Goal | Command |
|---|---|
| iOS dev build + Metro | `npx expo run:ios --device <udid>` (`npm run ios`) |
| Android dev build + Metro | `adb -s <serial> reverse tcp:3000 tcp:3000` and the same for the Metro port, then `npx expo run:android --device <avd> --port <port>`. Without the reverse, `localhost` on the emulator is the emulator itself |
| Web in Chromium (dev server) | `npx expo start --web --port 8081` (`npm run web`) |
| Metro only | `npx expo start` |
| Web build for Maestro | `npm run web:build` (writes `dist/`), then `npm run web:serve` (`serve --single` on 8081, so deep URLs like `/paciente` load the app) |
| Maestro suite on the web build | `npm run e2e:web` from the root: Postgres, seed, API, web build and `maestro test --headless` (CI runners have no display) |

- `pod install` needs a UTF-8 locale: run it (and `expo run:ios`) with `LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8`.
- Chromium for Argent: start Chrome with `--remote-debugging-port=<port> --user-data-dir=<temp dir>`; Argent addresses it as `chromium-cdp-<port>`.

- Run builds with `run_in_background`; the build is done when the command exits 0. Boot the simulator with Argent `boot-device` first.
- Native-code changes need a rebuild; JS changes hot-reload through Metro.
- `ios/` and `android/` are generated and gitignored.

## 3. Log in

Log in on the login screen with a seed persona (1 admin, 2 doctors, the patients of doctor 1, the demo patient; password `SEED_PASSWORD` from `.env`). Their credentials come from the seed of issue #4; never use real data. The patient (`/paciente`), doctor (`/medico`) and admin (`/admin`) stacks are separate: a URL of another role is not registered, so it lands on the home of the current role. On iOS and Android only patients get a session; a doctor or admin sees "Ingresá desde la web".

To skip the form, start a session from outside the app:

- **Web**: `POST /auth/login` with `platform: "web"` and `Origin: http://localhost:8081`, take `clinai_refresh` from `Set-Cookie`, write it with Argent `chromium-cookies` (`set`, url `http://localhost:3000/auth`, path `/auth`, `httpOnly`, `sameSite: Strict`) and open the app. It restores the session with `/auth/refresh` and `/auth/me`.
- **iOS**: `POST /auth/login` with `platform: "ios"`, then Argent `debugger-evaluate` in the app: find the `sessionStorage.ts` module with `__r.getModules()`, call its `setRefreshToken(<token>)` and reload with `debugger-reload-metro`.

## 4. Verify with Argent and Maestro

- iOS is verified with Argent on the simulator; the web build with Argent on Chromium and with Maestro (`maestro-e2e` skill). Compare screens with the interface prototype (`https://claude.ai/artifact/RHnwyzwBt2t2ZjAA7PFK3N`, read it with `read_artifact`).
- If the `mcp__argent__*` tools are not loaded, say so in the PR and verify with what you have.

## 5. Native debugging

- `lldb`: launch the app first, then attach by PID (`ps -axo pid,command | grep "<udid>/data/Containers/Bundle"`). `lldb --waitfor` blocks Argent `launch-app`, which aborts after ~2.5 min.
- Detach with `process detach` before ending lldb.
- Debug builds expose the JS debugger: use Argent `debugger-connect` on the Metro port.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| The app cannot reach the API | The API is not running, or Postgres/Redis are down | `npm run infra:up`, then start the API server |
| `docker compose up` fails with "port is already allocated" | Another Postgres or Redis listens on 5432 / 6379 | Set `POSTGRES_PORT` / `REDIS_PORT` in `.env` and the matching `DATABASE_URL` / `REDIS_URL` |
| `pod install` fails with `Unicode Normalization not appropriate for ASCII-8BIT` | The shell has no UTF-8 locale | Run it with `LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8` |
| A deep URL of the web build answers 404 | The build is served without SPA fallback (`expo serve`) | Serve it with `npm run web:serve` (`serve --single`) |
| Every Argent `launch-app` / `open-url` hangs as a stuck `simctl launch` / `openurl` | lldb was killed while attached, which kills the app and wedges the simulator | Kill those `simctl` processes for your udid, then run Argent `boot-device` with `force: true` |

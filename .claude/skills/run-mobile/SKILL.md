---
name: run-mobile
description: Build, run, or debug the ClinAI app (apps/mobile/clinai, Expo with React Native Web) on an iOS simulator or in Chromium, together with the local backend. Use before `expo start`, `expo run:ios`, the web build, Metro start, simulator boot, login in the app, Maestro flows, Argent checks, or native debugging (lldb).
---

# Run the ClinAI app

One Expo app serves both roles (ADR 0002): the patient on iOS and web, the doctor on desktop web (M1–M5). Every step runs in the main thread, where the user can watch it. The run is done when the app shows the screen you need on the simulator or in Chromium.

The Expo project, its scripts (`ios`, `web`, the web build served for Maestro) and its bundle id are created by issue #10. Until it is merged, check `apps/mobile/clinai/package.json` for the scripts that exist and update this skill when they change.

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
- The worker gets its command with issue #7; the Postman runner (`npm run test:api:local`) starts Postgres, the seed and the services.

## 2. Build and run the app

From `apps/mobile/clinai`:

| Goal | Command |
|---|---|
| iOS dev build + Metro | `npx expo run:ios --device <udid>` |
| Web in Chromium | `npx expo start --web` |
| Metro only | `npx expo start` |

- Run builds with `run_in_background`; the build is done when the command exits 0. Boot the simulator with Argent `boot-device` first.
- Native-code changes need a rebuild; JS changes hot-reload through Metro.
- `ios/` and `android/` are generated and gitignored.

## 3. Log in

Log in with a seed persona (1 admin, 2 doctors, the patients of doctor 1, the demo patient). Their credentials come from the seed of issue #4; never use real data. The patient stack and the doctor stack are separate: a URL of the other role must not show.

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
| Every Argent `launch-app` / `open-url` hangs as a stuck `simctl launch` / `openurl` | lldb was killed while attached, which kills the app and wedges the simulator | Kill those `simctl` processes for your udid, then run Argent `boot-device` with `force: true` |

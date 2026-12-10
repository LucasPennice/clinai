# ClinAI

Clinical support platform for Instituto Médico Kineox: patients complete a pre-consultation before their appointment, and the doctor arrives with a summary, the history and the analyzed study.

## Layout

```text
apps/
  _shared/          client code shared by every app, and the client lint plugin
  mobile/_shared/   mobile UI kit, theme, infra wrappers and the client lint presets
  mobile/clinai/    the Expo app (iOS, Android and web), patient, doctor and admin
  api/              Node + Express server and BullMQ worker
packages/           contract shared by the app and the API (domain, api, config, i18n, utils)
services/           mocks of external systems and the MedGemma service
infra/demo/         Dockerfiles and nginx config of the demo
docs/               handoff, ADRs, glossary, client architecture, demo script
```

## Requirements

- Node 24 (`.nvmrc`) and Docker.
- [uv](https://docs.astral.sh/uv/) for the MedGemma service (it installs Python 3.13 by itself).
- For the API tests, the [Postman CLI](https://learning.postman.com/docs/postman-cli/postman-cli-installation/); for the e2e flows, [Maestro](https://maestro.dev) and Chromium.
- For the demo, llama.cpp (`brew install llama.cpp`) and `cloudflared` (`brew install cloudflared`).

## Local environment

Everything runs on the laptop against mocks: no real credential is needed.

```bash
npm ci
cp .env.example .env
npm run infra:up              # Postgres, Redis and an S3 mock in Docker
npm run db:setup              # drops, migrates and seeds the database
```

Then, one terminal each:

```bash
npm run mocks:start                               # HCE, appointments system and Anthropic-compatible mock on :4010
npm run medgemma:start                            # MedGemma service on :8001, fixed answers
npm run dev:server -w @clinai/backend             # API on :3000
npm run dev:worker -w @clinai/backend             # BullMQ worker
npm run web -w @clinai/mobile                     # web app on :8081 (or `npm run ios -w @clinai/mobile`)
```

Sign in with the seeded accounts; the password is `SEED_PASSWORD` in `.env`:

| Account | Role |
|---|---|
| `paciente1@clinai.test` and on (`apps/api/scripts/seedData.ts`) | Patients: `paciente6` is the demo patient, with an appointment in 20 hours |
| `medico1@clinai.test`, `medico2@clinai.test` | Doctors, web only |
| `admin@clinai.test` | Administrator, web only |

`npm run db:setup:sample-history` loads the same seed plus three months of fictitious history for the indicators dashboard. `npm run infra:down` stops the containers.

## Checks

```bash
npm run all:lint              # exact versions, client structure, ESLint (also the pre-commit hook)
npm run all:typecheck
npm run test:api:local        # starts mocks, MedGemma, API and worker, then runs the Postman collection
npm run e2e:web               # builds the web app and runs the Maestro flows in Chromium
```

CI runs the first three on every pull request; the Maestro workflow runs too but does not block.

## Configuration

Every variable is in `.env.example`, with local values that are not real credentials. The ones that change between environments:

| Variable | Local | Demo |
|---|---|---|
| `ANTHROPIC_BASE_URL`, `ANTHROPIC_API_KEY` | The mock on `:4010` | Real API, from `DEMO_ANTHROPIC_API_KEY` |
| `MEDGEMMA_ADAPTER` | `mock` | `local` (llama.cpp on the laptop, `LOCAL_MODEL_URL`, `LOCAL_MODEL_TOKEN`) or `huggingface` (`HF_ENDPOINT_URL`, `HF_API_TOKEN`) |
| `R2_*` | The S3 mock (`R2_ENDPOINT=http://127.0.0.1:9090`) | The demo's S3 mock or an R2 bucket (`DEMO_R2_ENDPOINT` empty) |
| `WEB_APP_ORIGIN`, `COOKIE_SECURE` | `http://localhost:8081`, `false` | `https://app.<DEMO_DOMAIN>`, `true` (set by `demo:up`) |
| `DEMO_*`, `CLOUDFLARE_*` | Unused | Domain, tunnel, allowed IPs and the Cloudflare API token |

The keys in `.env.example` (`FIELD_ENCRYPTION_KEY`, `BLIND_INDEX_KEY`, `ACCESS_TOKEN_SECRET`, `FILE_ENCRYPTION_KEY`) are for local use only. Anything beyond the demo needs its own, generated with `openssl rand -base64 32`.

## Demo on the laptop

The demo runs the API, worker, mocks, MedGemma service and web build in Docker, with real Claude and MedGemma 4B on the laptop, published on the team's domain through Cloudflare Tunnel and limited to allowed IPs. One-time setup (MedGemma weights, tunnel, `.env`, IP rule) is in [`infra/demo/README.md`](infra/demo/README.md). Before presenting:

```bash
npm run medgemma:local-model  # terminal 1
npm run demo:up               # terminal 2: web, API and tunnel
npm run demo:check            # one line per step of a whole pre-consultation; resets the demo at the end
```

`npm run demo:up:local` and `npm run demo:check:local` do the same without the tunnel, on `http://localhost:8080`. `npm run demo:reset` brings the demo back to the seed; `npm run demo:down` stops it. The presenter's script, in Spanish, is [`docs/demo.md`](docs/demo.md).

## Patient app on phones

The patient app goes to TestFlight (internal testers) and Play internal testing with the EAS `demo` profile, pointing at `https://api.<DEMO_DOMAIN>`. Account setup and build commands are in [`infra/demo/README.md`](infra/demo/README.md#patient-app-on-phones).

## Changes from the Etapa 3 document

[`docs/cambios-etapa-3.md`](docs/cambios-etapa-3.md) (in Spanish) lists what the prototype does differently from the Etapa 3 document and why, and the inconsistencies in the document to fix before submitting.

# ClinAI

Clinical support platform for Instituto Médico Kineox: patients complete a pre-consultation before their appointment, and the doctor arrives with a summary, the history and the analyzed study.

## Layout

```text
apps/
  _shared/          client code shared by every app, and the client lint plugin
  mobile/_shared/   mobile UI kit, theme, infra wrappers and the client lint presets
  mobile/clinai/    the Expo app (iOS and web), patient and doctor
  api/              Node + Express server and BullMQ worker
packages/           contract shared by the app and the API (domain, api, config, i18n, utils)
services/           mocks of external systems and the MedGemma service
docs/               handoff, ADRs, glossary, client architecture
```

## Setup

Requires Node 24 (`.nvmrc`) and Docker.

```bash
npm ci
cp .env.example .env
npm run infra:up
npm run all:lint
npm run all:typecheck
```

`npm run infra:up` starts Postgres and Redis; `npm run infra:down` stops them.

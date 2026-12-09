---
name: plan-feature
description: >-
  Feature planning and GitHub issue creation for ClinAI (epics per use case CU-XX, story
  sub-issues). Use when the user mentions planning, spec, scope, ticket, feature design, RFC,
  technical design, stress-test, or wants to break down what to build for a feature.
  Also trigger for /plan-feature or when they say "plan", "spec", "scope", "ticket",
  or "what do I need to build for X".
---

# Plan feature

Planning for **ClinAI** (`LucasPennice/clinai`). Lifecycle: plan → build → validate → share. This skill owns **plan** and publishes the source of truth as **GitHub issues** on project https://github.com/users/LucasPennice/projects/3.

## Stack (do not rediscover)

- App: one Expo app with React Native Web, patient on iOS and web, doctor on desktop web — `apps/mobile/clinai` and `apps/mobile/_shared` (ADR 0002)
- API: long-lived Node + Express server and BullMQ worker — `apps/api` (ADR 0001, `backend-architecture` skill)
- Contract: `packages/domain` (entities, states, `AppErrorCode`), `packages/api` (client, Zod schemas), `packages/config`, `packages/i18n` (es-AR only), `packages/utils`
- Postgres with application-level encryption (ADR 0003), Redis, Cloudflare R2 with EU jurisdiction
- `services/mocks` (HCE, appointment system, Anthropic-compatible endpoint), `services/medgemma` (Python, mock by default)
- Requirements: `docs/reference/etapa-3.pdf`; decisions: `docs/HANDOFF.md` section 3 and `docs/adr/`; names: `docs/GLOSSARY.md`

## Core principles

1. **Product first, tech second.** What the use case gives the patient or the doctor before how it is built.
2. **Epics are use cases.** One epic per `CU-XX` (title `CU-XX Name`), plus the phase epics (Preparación, Cierre). Each story is a sub-issue of its epic. Phases are order and dependencies, not epics.
3. **The contract first.** The first story of each use-case epic writes the endpoint schemas in `@clinai/api` and the states in `@clinai/domain`, so the app and the API can advance in parallel.
4. **Explore before inventing.** Read the glossary, the ADRs, the schema, the routes and the related issues before filling the technical sections. Do not invent tables or endpoints that already exist under another name.
5. **Decisions are not re-litigated.** `docs/HANDOFF.md` section 3 and the ADRs are closed. A missing decision is a question in the issue (with a recommendation), not a guess.
6. **Health data rules apply to every story** that touches it: authorization by role and by relationship, audit of each read and write, and pseudonymization before anything leaves for an LLM.

## Relationship to other skills

| Need | Skill |
|------|--------|
| Stress-test / interview the plan | `grilling` (the user starts `/grill-with-docs`) — run **before** writing the issues |
| New term or ADR | `domain-modeling` |
| Bug still under investigation | Debug first and gather runtime evidence; add the cause to the issue only once it is confirmed |

## Writing rules (every template)

- **Spanish**, drafts included. Code, paths and identifiers stay as in the code.
- **Write only what is strictly necessary.** The team knows the product and the stack. No generic context, no sections that restate the obvious.
- **No noise.** Do not mention things that no longer exist, and do not add lines saying that something lives in another ticket.
- **Fuera de alcance** only lists what a reader would reasonably expect this ticket to do. Omit it otherwise.
- The repo is **public**: no secrets, real patient data or real names in issues.

## Workflow

1. **Offer the grill** if scope or decisions are still fuzzy. Resolve branches there first.
2. **Explore** the repo and the open issues for current touchpoints (`gh issue list --label story`).
3. **Publish** with `gh` (writes need `GH_TOKEN=$(gh auth token --user LucasPennice)`):
   - Create: `gh issue create --title "..." --label story,prototipo --body-file <draft>` (`epic` instead of `story` for an epic).
   - Attach a story to its epic: `gh api repos/LucasPennice/clinai/issues/<epic>/sub_issues -F sub_issue_id=<story database id>` (the id from `gh api repos/LucasPennice/clinai/issues/<n> --jq .id`).
   - Record each hard dependency: `gh api repos/LucasPennice/clinai/issues/<n>/dependencies/blocked_by -F issue_id=<blocker database id>`, and name it in the body under **Depende de**.
   - Add it to the project: `gh project item-add 3 --owner LucasPennice --url <issue url>`; Status starts at Todo.
   - Update existing: `gh issue edit <n> --body-file <draft>` (preserve intent).
4. After publishing, reply with the issue URLs, the **top 3 risks** and the **open decisions** before coding.

## Epic template

An epic is a **high-level overview**: what the use case delivers and the order of its stories. Risks, decisions, tasks and tests belong in the stories. Do not list the sub-issues in the body: GitHub's sub-issue panel shows them.

```markdown
Qué entrega el caso de uso, en un párrafo. Pantallas que cubre (P1–P5, M1–M5). Decisiones en `docs/adr/`; vocabulario en `docs/GLOSSARY.md`.

**Orden:** #a → (#b, #c en paralelo) → #d.
```

## Story template

```markdown
Parte de #<epic>.

**Depende de:** #<n>, #<m>   *(omit if none)*

**Objetivo.** Lo que la historia logra y para quién, en una o dos oraciones.

**Qué hacer (impactos)**
- Cambio + lo que afecta (paquete, capa, pantalla, endpoint, cola). No es una receta de implementación.

**Fuera de alcance.** Lo que alguien esperaría razonablemente y no entra.   *(omit if none)*

**Criterios de aceptación (Postman | Argent | Maestro)**
- Resultado verificable, con el status y el `code` esperados cuando es API, y los casos de permisos (otro médico, otro paciente, interpretación bloqueada).
```

- Backend stories name the Postman folder their criteria become (`backend-test-plan` rule). Client stories name the `testID`s and the Maestro flow on the web build.
- Every criterion is an outcome someone can verify, not an activity.

## Bug template

A bug issue documents what was observed, not why it happens. Never include an undiagnosed cause; add it only when confirmed with evidence from the same environment.

```markdown
**Qué pasa.** Lo que ve el usuario, en una o dos oraciones.

**Entorno.** Web (Chromium) | iOS simulator — pantalla — commit o PR.

**Pasos**
1. …

**Esperado:** …
**Actual:** …

**Criterios de aceptación**
- …
```

## Tone

- Direct. No filler. Concrete over abstract.
- Tradeoffs: always state what you gain **and** lose.
- Use the glossary's vocabulary.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `gh issue create`, `gh api` or `gh project` fails with permission or "not found" | The default `gh` account (`lucaspennice-torem`) can read the repo but not write | Prefix the call with `GH_TOKEN=$(gh auth token --user LucasPennice)` |
| `gh project item-add` prints "token needs project access" | The token lacks the project scopes | Run `gh auth refresh --user LucasPennice -s read:project,project`, then retry |
| `sub_issues` or `blocked_by` answers 422 | The id passed is the issue number, not its database id | Read the id with `gh api repos/LucasPennice/clinai/issues/<n> --jq .id` |

# Skillin' reference architecture (origin/dev, 2026-12-09)

Source repo: `~/Desktop/proyectos/SkillinMVP`, branch `origin/dev`. Read files there with `git show origin/dev:<path>`. This is the template ClinAI copies; open decisions are listed at the end.

## Files to port first

| What | Path in SkillinMVP |
|---|---|
| Client architecture spec (L1–L28, E1–E6) | `docs/client-architecture.md` |
| Macro architecture | `docs/architecture.md` |
| Mobile lint presets | `apps/mobile/_shared/eslint/{base,boundaries,architecture}.js` |
| Client custom lint rules (14, incl. `no-comments`) | `apps/_shared/eslint/plugin.cjs` |
| Backend lint | `supabase/eslint.boundaries.config.js`, `supabase/eslint-rules/` (8 rules) |
| Root lint | `eslint.config.js` |
| CI guards | `scripts/ci/exact-versions.mjs`, `scripts/ci/client-structure.mjs`, `scripts/ci/supabase-typed-lint.mjs` |
| Store/context helpers | `apps/_shared/libs/Store/` |
| Postman runner | `scripts/api-tests/run-local.mjs`, `postman/`, `.postman/resources.yaml` |
| E2E gate hook | `.claude/settings.json` + `.claude/hooks/require-e2e-green.mjs` |
| Rules | `.claude/rules/*.md` (25 files) |
| Glossary / ADR format | `.cursor/docs/GLOSSARY.md`, `.claude/skills/domain-modeling/ADR-FORMAT.md` |

## Monorepo

- npm workspaces: `apps/_shared`, `apps/mobile/*`, `apps/web/*`, `packages/*`. `.npmrc save-exact=true`. Prettier: width 100, single quotes, no trailing commas.
- `all:lint` = exact-versions → client-structure → root eslint → each workspace lint → `supabase:lint` (deno lint + deno check + typed boundaries).
- Husky pre-commit: `onSchemaUpdate`, `all:lint`. Post-commit: `postman:push` when `postman/` changed.
- CI: `lint.yml` (all:lint + mobile typecheck), `integration.yml` (Postman against local Supabase when backend paths change), `pull-request.yml` (migration gates), `native-impact.yml`. Maestro is not in CI; a Claude PreToolUse hook blocks `gh pr create` until e2e is green.
- Packages (pure TS, `.ts` import extensions, consumed as source by Deno via import map):
  - `config`: `endpoints`/`pathSegments`, `HttpStatus`, constants. Imports nothing.
  - `domain`: entities, `*Dto`, `*Result`, enums, `AppErrorCode`. Imports nothing.
  - `api`: `createApiClient`, axios `HttpService`, Zod `z.strictObject` request schemas (shared with backend), repositories → services, `BaseError`, `PaginatedResponse`.
  - `i18n`: `getTranslations(ns)` at module level, never edit an existing key.
  - `utils`: `tryCatch`/`tryCatchSync`, `parseZodError`, `replaceTranslation`.

## Client (apps/mobile)

- Expo 57.0.26, RN 0.86.3, React 19.2.3, React Navigation 8 alpha (no expo-router), TanStack Query 5.104.1, Unistyles 3.8.2, Reanimated 4.5.1, zustand 5.0.14, Redux Toolkit 2.11.2, zod 4.6.7, TS 6.0.3, eslint 9.39.4, eslint-plugin-boundaries 7.3.0.
- `apps/mobile/_shared` (`@skillin/mobile-shared`): UI kit components, theme contract, `infra/external/<sdk>` (SDK wrappers), `infra/internal/<service>` (alert, snackbar, navigationActions…), eslint presets. Libraries as peerDependencies.
- App `app/` may only hold: `root`, `pages`, `features`, `components`, `data`, `theme`, `routes.ts`.
  - `pages/`: one file per screen; composes features and wires props/navigation.
  - `features/<F>/{Public,_Actions,_Store,_Hooks,_Utils,_Constants,_Types,_Element}`. Features never import each other. `_Store` = 5 files (store, Provider, selectors, reducers, types), scoped zustand via `createScopedStore`.
  - `data/` only `api|domain|device|screen|navigation|store|utils`; folder chosen by what the file imports (navigation → screen → domain → device → utils).
  - `data/api/<resource>/`: one TanStack hook per endpoint, key factory `<res>Keys.ts`; wrappers `useQuery`, `useMutation` (`{run, exec, data, isPending, isError, isSuccess, error}`), `useFetchQuery`.
- Dependency direction: root → pages → features → components → data → mobile/_shared → apps/_shared → packages. Third-party packages only in root, `infra/external`, shared components (allowlist: react, RN, reanimated, worklets, gesture-handler, unistyles, `@skillin/*`). zustand/TanStack only in `data` and `_Store`; zod/redux only in `data`.
- Lint bans: comments, `createContext`, `useEffect` in views, multiple dispatch per handler, impure component views, hooks in assembled `Public/<Comp>.tsx`, `return null` components, `renderX()` calls.
- Cross-feature behavior only through navigation actions (`defineAction`, `useRegisterActions`, `useScreenReady`, `useRunAction`).
- Maestro: `e2e/Maestro/{config.yaml, flows/<Area>, helpers/app}`, kebab-case testIDs, `tags: [seed:<name>]`, seeds in `scripts/e2e/seeds/*.mjs`, iOS simulators only (4 shards).
- **No web build precedent**: `platforms: ['ios','android']`.

## Backend (supabase/functions, Deno 2 + Hono 4)

- Layers: `functions/<fn>/index.ts` (route table) → `_shared/controllers/<d>.controller.ts` (parse Zod from `@skillin/api`, call ONE workflow, `respond.*`) → `_shared/workflows/<d>.ts` (one use case per export, only place combining modules, opens transactions) → `_shared/modules/<m>/{index,<m>.service,<m>.checker,<m>.repository,types,constants,helpers/}` → `_shared/infra/` + `_shared/utils/<d>/`.
- Lint: boundaries default-disallow; drizzle/pg only in repositories; each SDK only in its `infra/<svc>.ts`; `fetch` only in `infra/fetchExternal.ts`; no `Date.now()` (use `infra/clock`), no `throw new Error` (use `BaseError`), no try/catch in workflows/services/checkers (use `tryCatch`); checkers pure and sync; `.transaction` only in `infra/db.ts`; responses only via `respond.ts`; no `as`; max 80 lines per function; no `waitUntil`, no dynamic import, no detached promise chains.
- Auth: `authMiddleware` + `identityMiddleware` → `Actor`; services take ids, never the Actor; authorization in workflows/checkers (RLS enabled but bypassed by direct pg).
- Errors: `BaseError(status, AppErrorCode)`; Zod → 400 `SCHEMA_ERROR`; upstream failure → 503 via `serviceUnavailable()`; no success envelope; `paginated` = `{data,total,limit,offset}`.
- DB: Drizzle schema in `_shared/schema`, migrations in root `drizzle/` with `-- phase: expand|contract` + `verify.sql`.
- R2 already exists: `infra/r2.ts` (S3 client, 5 s connect, 15 s idle, 1 attempt).
- **No queues, cron, background work or LLM integration exist.** Everything finishes before the response.

## Postman

- v3 YAML folder format, one `*.request.yaml` per request. `Skillin API` = catalog by domain; `Skillin Tests` = suite, `0. Setup` logs in personas, one folder per ticket, `pm.test` assertions in `afterResponse`.
- `run-local.mjs`: supabase start → migrations + seed.sql → mocks → functions serve → `postman collection run "<Tests>" -e Local -i <folder>...`.

## Known inconsistencies in Skillin' (do not copy)

- maestro-e2e skill mentions a `.husky/pre-push` that does not exist.
- TS 5.9.3 at root vs 6.0.3 in mobile; drizzle-orm 1.0.0-rc.4 (Node) vs 0.45.1 (Deno); `deno.json` deps unpinned.
- CI does not typecheck web.

## Open decisions for ClinAI (Phase 0 grill)

1. Backend runtime: Skillin' stack (Supabase + Deno + Hono) vs the Etapa 3 doc (Node + Express + BullMQ/Redis).
2. Async work (LLM summaries, MedGemma, retries): separate worker process vs Postgres queues (pgmq + pg_cron) — Skillin' has no precedent.
3. Web target for doctor screens M1–M5 and Maestro on web — Skillin' has no precedent.
4. LLM integration + anonymization module shape inside `infra/` / `modules/`.
5. Which `.claude/rules` and skills to adapt (paths reference `supabase/`, `apps/mobile/skillin`, SKL tickets).

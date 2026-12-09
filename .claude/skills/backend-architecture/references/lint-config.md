# Backend boundaries lint

The config lives in the repo and is the source of truth. Read it before touching it:

| File | Purpose |
|---|---|
| `supabase/eslint.boundaries.config.js` | Elements, policies, restricted imports and the typed rules. It sits outside `functions/` so `deno lint` does not process it. |
| `supabase/functions/tsconfig.lint.json` | The program of the typed lint and the tsconfig of the ESLint resolver: same `paths` as `deno.json`, `strict`, `lib: ["ESNext"]` plus the Deno globals, and `zod`, `axios` and `libphonenumber-js` pointed at the Deno copies so `packages/*` gets the runtime versions too. |
| `package.json` (root) | `supabase:lint:boundaries`, chained at the end of `supabase:lint`, runs `supabase:lint:deps` and then `scripts/ci/supabase-typed-lint.mjs`. Runs in pre-commit and in CI (`all:lint`). |
| `supabase:lint:deps` | Copies `deno.json` and `deno.lock` to `supabase/.typed-lint/` (gitignored, same depth as `functions/`, so the relative entries still point at `packages/`), installs the import map there with `deno install --node-modules-dir=auto --frozen` at the versions of `deno.lock`, and writes the Deno globals with `deno types` to `supabase/.typed-lint/deno.d.ts`. About 0.1 s when cached. |
| `scripts/ci/supabase-typed-lint.mjs` | Links `supabase/functions/node_modules` to `../.typed-lint/node_modules` only while ESLint runs and removes the link afterwards, also on Ctrl-C. A lasting `node_modules` there would shadow the root `drizzle-orm` 1.0 for `drizzle-kit` (it fails with `fk.isNameExplicit is not a function`). `deno.json` sets no `nodeModulesDir`, so Deno, the edge runtime and deploys never read that link. |

```bash
npm run supabase:lint:boundaries
```

Versions: `eslint` 9.39, `eslint-plugin-boundaries` 7.3.0, `eslint-import-resolver-typescript` 4.4.5, `typescript-eslint` 8.71, `typescript` 5.9 for the typed program. Boundaries v7 uses `boundaries/dependencies` with `policies`. Examples with `element-types` or `${from.moduleName}` are from v6 and do not apply.

The root ESLint ignores `supabase/functions/**`. With `-c` only this config is used, so that ignore does not apply.

## How to read the config

- **Policies are evaluated in order and the last match wins.** The exceptions (`workflow` → `workflow`, unresolved alias) go at the end to override the `allow`s above them.
- **Elements = folders.** In boundaries 7 an element classifies a folder. `partialMatch: false` anchors the pattern to the repo root. Loose files (`respond.ts`) and `*.repository.ts` files are classified with `boundaries/files`. A file can have several categories.
- **Same module.** `captured.moduleName` with the template `{{ from.element.captured.moduleName }}` lets a module import its own files and no other module's.
- **Entry through `index.ts`.** From a workflow, `fileInternalPath: 'index.ts'` is the only allowed file of a module.
- **Hono env.** A controller may import from `middleware/` only `types.ts`, and only with `import type` (`dependency: { kind: 'type' }`), to type `Context<ActorEnv>`.
- **`checkAllOrigins`, `checkUnknownLocals`, `checkInternals`.** All three default to `false`. Without them, external imports are not evaluated (the alias guard does not run), nor imports to undeclared folders, nor imports from one file to another within the same element.
- **Alias guard.** The last policy fails if an `@shared/*` import was left as an external package. That happens when an alias is missing from `tsconfig.lint.json`: without the guard, that import would pass unevaluated.
- **`.ts` and `npm:` / `jsr:`.** The `.ts` suffix resolves with no extra config. `npm:` / `jsr:` specifiers do not resolve, so they are restricted as text with `no-restricted-imports`.
- **External clients.** `EXTERNAL_CLIENTS` lists each SDK (`@supabase/*`, `@aws-sdk/*`, `jose`, `@sentry/*`) with the `infra/` files that wrap it. The config builds the blocks from it: `infra/` and `schema/` forbid every client, each client's files get a block that forbids the others, and `functions/<function>/`, `middleware/` and `respond.ts` forbid them all. Modules, workflows, utils and controllers get them through `IO` (`POSTGRES`, the clients and `OTHER_IO`). The Sentry entry is the explicit exception: its transport keeps the global `fetch`, bounded by `flush(2000)`.
- **Repositories.** `REPOSITORY_IMPORTS` is an allowlist written as a negative-lookahead `regex`: `drizzle-orm`, `@shared/schema`, `infra/db`, `infra/types`, `infra/clock`, `infra/sql`, `utils/<domain>/types.ts`, `@skillin/domain|api|config`, and the module's own `./types.ts`, `./constants.ts` and `./helpers/`. Anything else (an external client, `fetchExternal`, `infra/r2.ts`, Hono) fails.
- **Identity in modules.** The modules block (services and helpers) adds `IDENTITY`, which forbids `@shared/infra/identity/*`: a service takes ids or the `CurrentUser` (`infra/types.ts`), never the `Actor`, and never resolves the caller. Repositories fail it through `REPOSITORY_IMPORTS` and checkers through `CHECKER_IO`. Workflows have their own block without it, since they receive the `Actor`.
- **Global `fetch`, sockets and `waitUntil`.** `no-restricted-globals` forbids `fetch` everywhere except `infra/fetchExternal.ts`, and `WebSocket` everywhere. `no-restricted-properties` forbids `globalThis.fetch`, `self.fetch`, `Deno.connect` / `connectTls` / `connectQuic` and any `.waitUntil` in all of `functions/`. `OTHER_IO` forbids `node:http`, `node:https`, `node:http2`, `node:net`, `node:tls` and `node:dgram` outside `infra/`. `skillin/no-dynamic-import` forbids `import()` in all of `functions/`, since neither `no-restricted-imports` nor boundaries check it. Each of these was checked with a violation in a service or a repository.
- **Custom rules** in `supabase/eslint-rules/`, plugin `skillin`:
  - `or-throw-naming`: in checkers, helpers and utils, a function with its own `throw` ends in `OrThrow`, and an `OrThrow` function has its own `throw`.
  - `one-export-per-file`: helpers and utils export a single function, named after the file.
  - `layer-file-naming`: `controllers/<d>.controller.ts` exports only `<d>Controller`. The root of `modules/<m>/` holds only `index`, `types`, `constants`, `<m>.service` (`<m>Service`), `<m>.checker` (`<m>Checker`) and `<m>.repository` (`<m>Repository`). A `*.repository.ts` outside a module root fails.
  - `module-entry`: `modules/<m>/index.ts` only re-exports. As values, only `./<m>.service.ts` and `./<m>.checker.ts`. Types from any file of the module. No `export *`.
  - `one-workflow-per-handler`: each method of the controller object calls exactly one workflow.
  - `no-detached-promise-chain`: a statement that is only a `.then` / `.catch` / `.finally` chain fails. `no-floating-promises` accepts a trailing `.catch` as handled, and that is fire-and-forget.
- **Pure checkers:** their block forbids `@shared/*`, the module's own repository and service, `await` and `async` functions. It repeats `IO`, `HONO` and the module syntax restrictions because it overrides that block.
- **`functions/<function>/`:** `no-restricted-syntax` forbids `.parse` / `.safeParse` / `.parseAsync`. Parsing goes in the controller.
- **Transactions:** the last block covers all of `functions/` except `infra/db.ts` and forbids the `transaction` property with `no-restricted-properties`, so `runInTransaction` is the only way to open one. The block before it gives `infra/db.ts` the same rule without `TRANSACTION`, so `globalThis.fetch` and `waitUntil` stay forbidden there too.
- **Typed rules:** the first block parses with `project: ./functions/tsconfig.lint.json`. A block over all of `functions/` turns on `@typescript-eslint/no-floating-promises` (`checkThenables`, so an unawaited Drizzle query counts, and `ignoreVoid: false`), `no-misused-promises`, `consistent-type-assertions` with `assertionStyle: 'never'` (`as const` stays allowed), `max-lines-per-function` 80 and `skillin/no-detached-promise-chain`. The whole run takes about 2 s and 1 GB.
- **One Zod.** `packages/api` and the import map pin the same Zod version, and `tsconfig.lint.json` maps `zod` to the Deno copy. Two Zod versions in one program make TypeScript compare both libraries in `parseAnswerOrThrow`: the run took 28 s and 8.5 GB and ran out of memory with Node's default heap.
- **Raw responses:** controllers, middleware and `functions/<function>/` forbid `new Response`, `Response.json` / `redirect` / `error` and `json` / `text` / `body` / `html` / `newResponse` / `redirect` called on any identifier but `respond`, so the Hono context is caught whatever its name (`c`, `ctx`, `context`), with `no-restricted-syntax`. `c.req.json()` is called on a member, not an identifier, so reading the body passes. Only `respond.ts` builds a `Response`.
- **`no-restricted-imports` in a single block per file.** ESLint does not merge two configs of the same rule on one file: the last one wins. Before adding a block, check that it does not overlap.

## Migration status

The migration from legacy is finished. No `services/`, `repositories/`, loose `utils/*.ts` files or legacy controllers remain, and the config no longer has the `legacy` element, the `legacyFile` category, `LEGACY_CONTROLLERS` or `MIGRATION_DEBT`.

| Piece | Where it ended up |
|---|---|
| Postgres, context, JWT auth, sentry, clock, identity | `infra/` (`db`, `context/`, `auth`, `sentry`, `clock`, `identity/`) |
| External clients, each with its deadline | `infra/` (`fetchExternal`, `supabase`, `supabaseAuth`, `r2`, `revenueCat`, `auth` for the JWKS) |
| Shared SQL fragments (`jsonArrayFrom`, `keepColumnsQualified`, answer columns and teacher profile columns) | `infra/sql/` |
| Domains | `modules/<module>/`: `appVersionPolicy`, `auth` (service over `infra/supabaseAuth`), `category`, `checkpoint`, `contentSync`, `course`, `enrollment`, `entitlement`, `featureFlag`, `lesson`, `message`, `onboarding`, `progress`, `reviewExercise`, `storage` (service over `infra/r2`), `user` |
| Shared pure code | `utils/grading/`, `utils/lessonSession/`, `utils/progress/`, `utils/questionContent/`, `utils/storage/` |

An SQL fragment used by a single repository lives inside that `*.repository.ts`: outside a repository the lint does not allow importing `drizzle-orm`.

## Common changes

- **New external client:** wrap it in an `infra/` file with its deadline and add an entry to `EXTERNAL_CLIENTS` with that file.
- **New alias in `deno.json`:** add it to `paths` in `tsconfig.lint.json`.
- **New or bumped package in `deno.json`:** run `deno install --config supabase/functions/deno.json` to update `deno.lock`; `supabase:lint:deps` runs with `--frozen` and fails on a stale lock. If a `packages/*` file imports it, map it in `tsconfig.lint.json` to `./node_modules/<package>`. Bump `zod` in `deno.json` and `packages/api/package.json` together.
- **New folder in `_shared`:** declare it as an element and place it in the graph. Otherwise `no-unknown-files` flags it and `checkUnknownLocals` rejects imports to it.
- **Never** add an exception to the config to make a PR pass. If the lint fails, fix the design.

## What is verified

In a copy of `supabase/functions`, files with a deliberate violation of each kind. All of them failed with the expected message, and the correct files passed clean:

| Violation | Rule that flags it |
|---|---|
| controller imports `modules/` | `boundaries/dependencies` |
| controller imports a value from `middleware/types.ts`, or any import from another `middleware/` file | `boundaries/dependencies` |
| function imports a workflow or a module | `boundaries/dependencies` |
| workflow imports a module's repository or service without going through `index.ts` | `boundaries/dependencies` |
| workflow imports another workflow | `boundaries/dependencies` (final policy) |
| module imports another module or a workflow | `boundaries/dependencies` |
| infra imports a module | `boundaries/dependencies` |
| utils imports schema or a module | `boundaries/dependencies` and `no-restricted-imports` |
| service imports `drizzle-orm` or `npm:@aws-sdk/...` | `no-restricted-imports` |
| `hono` in modules, workflows or infra | `no-restricted-imports` |
| `throw new Error`, `Date.now()`, `new Date()` | `no-restricted-syntax` |
| undeclared folder in `_shared` | `no-unknown-files` and `checkUnknownLocals` |
| missing `tsconfig.lint.json` | alias guard (273 `@shared` imports flagged) |
| checker imports infra, is `async` or uses `await` | `no-restricted-imports` and `no-restricted-syntax` |
| a module's `index.ts` re-exports the repository, uses `export *` or declares something | `skillin/module-entry` |
| misnamed file in `controllers/` or in a module root, `*.repository.ts` in `workflows/`, extra export in a service or checker | `skillin/layer-file-naming` |
| controller handler that calls two workflows | `skillin/one-workflow-per-handler` |
| `.parse()` in `functions/<function>/index.ts` | `no-restricted-syntax` |
| `getDb().transaction(...)` or destructuring `transaction` outside `infra/db.ts` | `no-restricted-properties` |
| workflow, function, middleware or another `infra/` file imports `@supabase/supabase-js`, `@aws-sdk/client-s3`, `jose` or `@sentry/deno` | `no-restricted-imports` (the message names the owning infra file) |
| repository imports `infra/r2.ts`, `infra/fetchExternal.ts` or `@supabase/supabase-js` (while `infra/clock.ts` passes) | `no-restricted-imports` (`REPOSITORY_IMPORTS`) |
| service or helper imports `infra/identity/types.ts` (`Actor`) or `infra/identity/resolveActor.ts`, checker or repository imports `infra/identity/types.ts`, while `CurrentUser` from `infra/types.ts` (service, repository) and the `Actor` in a workflow pass | `no-restricted-imports` (`IDENTITY`, `CHECKER_IO`, `REPOSITORY_IMPORTS`) |
| `fetch(...)` outside `infra/fetchExternal.ts`, `globalThis.fetch(...)`, `EdgeRuntime.waitUntil(...)` | `no-restricted-globals` and `no-restricted-properties` |
| `c.json`, `c.text`, `c.body`, `ctx.json`, `context.text`, `new Response` and `Response.json` in a controller, while `c.req.json()` passes | `no-restricted-syntax` |
| an unawaited repository call, an unawaited Drizzle builder, `void promise` | `@typescript-eslint/no-floating-promises` |
| `promise.catch(handler);` as a statement | `skillin/no-detached-promise-chain` |
| `ids.forEach(async (id) => ...)` | `@typescript-eslint/no-misused-promises` |
| `as unknown as number` (two reports) while `as const` passes | `@typescript-eslint/consistent-type-assertions` |
| an 83-line arrow function | `max-lines-per-function` |

In the real repo, `supabase:lint:boundaries` passes. A module that imports `drizzle-orm` outside its repository, imports another module or calls `Date.now()` fails with all three rules.

Resolution: `@shared/*` and `@skillin/*` resolve only through the tsconfig `paths`, which the resolver reads instead of Deno's import map. During the run, the npm packages of the import map resolve from the linked `supabase/functions/node_modules`, so the typed rules see Hono, Drizzle 0.45, pg, jose, Sentry and the AWS SDK at the versions that run.

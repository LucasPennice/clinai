# Backend boundaries lint

The config lives in the repo and is the source of truth. Read it before touching it:

| File | Purpose |
|---|---|
| `apps/api/eslint.config.js` | Elements, policies, restricted imports, restricted globals and properties, and the typed rules. |
| `apps/api/eslint-rules/` | Custom rules, plugin `backend`. |
| `apps/api/tsconfig.json` | The program of the typed lint and the tsconfig of the ESLint resolver: the `@backend/*` alias, `strict`, Node types. |
| `apps/_shared/eslint/plugin.cjs` | Client rules plugin `clinai`; the backend uses its `no-comments`. |

```bash
npm run lint --workspace=@clinai/backend
```

Versions: `eslint` 9.39, `eslint-plugin-boundaries` 7.3.0, `eslint-import-resolver-typescript` 4.4.5, `typescript-eslint` 8.71, `typescript` 6.0. Boundaries v7 uses `boundaries/dependencies` with `policies`. Examples with `element-types` or `${from.moduleName}` are from v6 and do not apply.

The root ESLint ignores `apps/api/**`: the workspace lint is the only one that covers it.

## How to read the config

- **Policies are evaluated in order and the last match wins.** The exceptions (`workflow` → `workflow`, unresolved alias) go at the end to override the `allow`s above them.
- **Elements = folders.** In boundaries 7 an element classifies a folder. `partialMatch: false` anchors the pattern to `boundaries/root-path`, the repo root. Loose files are classified with `boundaries/files`: `respond.ts` (`httpFile`), `server.ts` and `worker.ts` (`entry`) and every `*.repository.ts` (`repository`).
- **The graph.** `entry` → `route`, `job`, `http`, `infra`, `httpFile`. `route` → `controller`, `http`, `infra`, `httpFile`. `controller` → `workflow`, `httpFile`, and types only from `http`. `job` → `workflow`, and types only from `infra`. `workflow` → a module's `index.ts`, `infra`, `util`. `module` → its own files, `infra`, `util`. `infra` → `infra`. `util` → `util`. Everything may import `packages/*` and external packages, which the restricted imports then narrow per layer.
- **Same module.** `captured.moduleName` with the template `{{ from.element.captured.moduleName }}` lets a module import its own files and no other module's.
- **Entry through `index.ts`.** From a workflow, `fileInternalPath: 'index.ts'` is the only allowed file of a module.
- **Typed locals.** A controller may import from `middleware/` only with `import type` (`dependency: { kind: 'type' }`), to type the request locals. A job may import only types from `infra/`.
- **`checkAllOrigins`, `checkUnknownLocals`, `checkInternals`.** All three default to `false`. Without them, external imports are not evaluated (the alias guard does not run), nor imports to undeclared folders, nor imports from one file to another within the same element.
- **Alias guard.** The last policy fails if an `@backend/*` import was left as an external package. That happens when the alias is missing from `tsconfig.json`: without the guard, that import would pass unevaluated.
- **External clients.** `EXTERNAL_CLIENTS` lists each SDK (`bullmq` and `ioredis` → `infra/queue.ts`, `@aws-sdk/*` → `infra/r2.ts`, `@anthropic-ai/*` → `infra/claude.ts`) with the `infra/` files that wrap it. The config builds the blocks from it: `infra/` and `schema/` forbid every client, each client's files get a block that forbids the others, and every other layer forbids them all through `IO` (`POSTGRES`, the clients and `OTHER_IO`).
- **Express.** `EXPRESS` is forbidden in workflows, modules, utils, jobs, `worker.ts`, `infra/` and `schema/`. It is allowed in `server.ts`, `routes/`, `controllers/`, `middleware/` and `respond.ts`.
- **Repositories.** `REPOSITORY_IMPORTS` is an allowlist written as a negative-lookahead `regex`: `drizzle-orm`, `@backend/schema`, `infra/db`, `infra/types`, `infra/clock`, `infra/sql`, `utils/<domain>/types.ts`, `@clinai/domain|api|config`, and the module's own `./types.ts`, `./constants.ts` and `./helpers/`. Anything else (an external client, `fetchExternal`, `infra/r2.ts`, `env`) fails. When the field encryption of ADR 0003 lands, its infra file is added to this list, since repositories encrypt and decrypt.
- **Identity in modules.** The modules block (services and helpers) adds `IDENTITY`, which forbids `@backend/infra/identity/*`: a service takes ids, never the `Actor`, and never resolves the caller. Repositories fail it through `REPOSITORY_IMPORTS` and checkers through `CHECKER_IO`. Workflows have their own block without it, since they receive the `Actor`.
- **Global `fetch`, sockets and deferred work.** `no-restricted-globals` forbids `fetch` everywhere except `infra/fetchExternal.ts`, `WebSocket` everywhere, and `setTimeout` / `setInterval` / `setImmediate` outside `infra/`. `no-restricted-properties` forbids `globalThis.fetch` / `global.fetch` outside `infra/fetchExternal.ts`, and `process.nextTick` everywhere. `OTHER_IO` forbids `axios`, `undici` and `node:http`, `node:https`, `node:http2`, `node:net`, `node:tls`, `node:dgram` (with or without the `node:` prefix) outside `infra/`. `backend/no-dynamic-import` forbids `import()`, since neither `no-restricted-imports` nor boundaries check it.
- **Environment.** `no-restricted-properties` forbids `process.env` everywhere except `infra/env.ts`, which validates it with Zod.
- **Syntax.** `no-restricted-syntax` forbids `Date.now()`, `new Date()`, `throw new Error` and `try` everywhere in `src/`; `infra/` and `schema/` keep only `throw new Error` and `try` forbidden, since `infra/clock.ts` is the clock.
- **Custom rules** in `apps/api/eslint-rules/`, plugin `backend`:
  - `or-throw-naming`: in checkers, helpers and utils, a function with its own `throw` ends in `OrThrow`, and an `OrThrow` function has its own `throw`.
  - `one-export-per-file`: helpers and utils export a single function, named after the file.
  - `layer-file-naming`: `controllers/<d>.controller.ts` exports only `<d>Controller`, `routes/<d>.routes.ts` only `<d>Routes`, `jobs/<q>.job.ts` only `<q>Job`. The root of `modules/<m>/` holds only `index`, `types`, `constants`, `<m>.service` (`<m>Service`), `<m>.checker` (`<m>Checker`) and `<m>.repository` (`<m>Repository`). A `*.repository.ts` outside a module root fails.
  - `module-entry`: `modules/<m>/index.ts` only re-exports. As values, only `./<m>.service.ts` and `./<m>.checker.ts`. Types from any file of the module. No `export *`.
  - `one-workflow-per-handler`: each method of the controller or job object calls exactly one workflow.
  - `no-detached-promise-chain`: a statement that is only a `.then` / `.catch` / `.finally` chain fails. `no-floating-promises` accepts a trailing `.catch` as handled, and that is fire-and-forget.
  - `require-on-delete`: every `.references()` in `schema/` declares `onDelete`.
- **Pure checkers:** their block forbids `@backend/*`, the module's own repository and service, `await` and `async` functions.
- **Route tables:** `no-restricted-syntax` forbids `.parse` / `.safeParse` / `.parseAsync` in `routes/`. Parsing goes in the controller.
- **Transactions:** `no-restricted-properties` forbids the `transaction` property everywhere except `infra/db.ts`, so `runInTransaction` is the only way to open one.
- **Typed rules:** `@typescript-eslint/no-floating-promises` (`checkThenables`, so an unawaited Drizzle query counts, and `ignoreVoid: false`), `no-misused-promises`, `consistent-type-assertions` with `assertionStyle: 'never'` (`as const` stays allowed), `max-lines-per-function` 80.
- **Raw responses:** controllers, middleware and route tables forbid calling `json`, `send`, `sendStatus`, `sendFile`, `status`, `end`, `redirect`, `cookie`, `clearCookie`, `header`, `setHeader`, `writeHead`, `write`, `attachment`, `download` or `location` on any identifier but `respond`, so the Express response is caught whatever its name. Only `respond.ts` writes the response, the refresh-token cookie included.
- **One block per rule per file.** ESLint does not merge two configs of the same rule on one file: the last one wins. Each layer's `no-restricted-imports`, `no-restricted-syntax`, `no-restricted-globals` and `no-restricted-properties` live in a single block that already includes everything that applies (the checker block repeats the base syntax). Before adding a block, check that it does not overlap.

## Common changes

- **New external client:** wrap it in an `infra/` file with its deadline and add an entry to `EXTERNAL_CLIENTS` with that file.
- **New alias:** add it to `paths` in `apps/api/tsconfig.json`.
- **New folder in `src/`:** declare it as an element and place it in the graph. Otherwise `no-unknown-files` flags it and `checkUnknownLocals` rejects imports to it.
- **Never** add an exception to the config to make a PR pass. If the lint fails, fix the design.

## What is verified

On the empty skeleton, files with a deliberate violation of each kind. All of them failed with the expected message, and a correct chain (controller → workflow → module `index.ts` → service → repository) passed clean:

| Violation | Rule that flags it |
|---|---|
| controller imports a repository | `boundaries/dependencies` |
| controller imports a value from `middleware/types.ts` (an `import type` passes) | `boundaries/dependencies` |
| job imports a value from `infra/` (an `import type` passes) | `boundaries/dependencies` |
| workflow imports a module's repository without going through `index.ts` | `boundaries/dependencies` |
| workflow imports another workflow | `boundaries/dependencies` (final policy) |
| module imports another module | `boundaries/dependencies` |
| undeclared folder in `src/` | `boundaries/no-unknown-files` |
| `express` in a workflow | `no-restricted-imports` |
| repository imports `infra/env.ts` | `no-restricted-imports` (`REPOSITORY_IMPORTS`) |
| checker imports its repository, is `async` or uses `await` | `no-restricted-imports` and `no-restricted-syntax` |
| a module's `index.ts` re-exports the repository | `backend/module-entry` |
| misnamed file in `jobs/` | `backend/layer-file-naming` |
| controller handler that calls no workflow, job handler that calls two | `backend/one-workflow-per-handler` |
| `.parse()` and `res.json()` in a route table | `no-restricted-syntax` |
| `Date.now()`, `throw new Error`, `try/catch` in a workflow | `no-restricted-syntax` |
| `process.env` in a workflow | `no-restricted-properties` |
| `setTimeout` in a route table | `no-restricted-globals` |
| `fetch(...)` in a service | `no-restricted-globals` |
| an unawaited repository call | `@typescript-eslint/no-floating-promises` |
| `as unknown as string` (two reports) | `@typescript-eslint/consistent-type-assertions` |
| a comment | `clinai/no-comments` |

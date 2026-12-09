---
name: backend-architecture
description: Backend architecture and folder layout of supabase/functions (Deno Edge Functions with Hono). Use ALWAYS when creating, moving or refactoring code in supabase/functions, adding an endpoint, a use case, a module or an external integration, deciding where a file goes, reviewing a backend PR, or when a boundaries lint error appears, even if the request does not mention "architecture".
---

# Backend architecture

Layers `functions → controllers → workflows → modules → infra/utils`, per-entity checkers, Postgres only in repositories, external clients only in `infra/` with a deadline, `BaseError` with `AppErrorCode`, and boundaries enforced by `eslint-plugin-boundaries` plus custom rules.

**The lint is the source of truth.** Layers, imports, I/O, Hono, the clock, `throw`, `try/catch`, transactions opened outside `runInTransaction`, external clients imported outside their `infra/` file, the global `fetch`, raw sockets, a dynamic `import()`, `waitUntil`, file and export names, the `index.ts` gate, pure checkers, the one-workflow-per-handler rule, a `Response` built outside `respond.ts`, type assertions (`as`), floating or fire-and-forget promises and functions over 80 lines are all flagged by `npm run supabase:lint:boundaries` (runs in pre-commit and CI). The lint runs with types: it first installs the import map into `supabase/.typed-lint/node_modules` (`npm run supabase:lint:deps`). Write the code, run the lint and fix the design when it fails. Never add an exception to the config to make it pass.

This skill keeps only what the lint cannot see.

## Map

```text
supabase/functions/
  <function>/index.ts                 route table: middleware + controller method
  _shared/
    controllers/<domain>.controller.ts    parses with @skillin/api, calls a workflow, responds with respond
    workflows/<domain>.ts                 one use case per exported function; the only place that combines modules
    modules/<module>/
      index.ts                            exports service, checker and public types
      <module>.service.ts | .checker.ts | .repository.ts
      types.ts | constants.ts
      helpers/                            what only this module uses
    infra/                                db, runInTransaction, schema, context (timing), sentry, clock, identity/ (Actor, resolveActor),
                                          external clients: fetchExternal, readExternalJson, supabase, supabaseAuth, r2, revenueCat, auth (jose)
    utils/<domain>/                       pure code used by several modules
    middleware/, respond.ts
```

The same domain name in every layer: `checkpoint.controller.ts`, `workflows/checkpoint.ts`, `modules/checkpoint/`. Entities live in `@skillin/domain`, and HTTP contracts and Zod schemas in `@skillin/api`.

## Rules the lint does not see

- **Always go through a workflow**, even when the use case touches a single module. One that only forwards the call is expected: `export const getLessonById = (id: Lesson['id']) => lessonService.getById(id);`.
- **Repeated sequences:** if two use cases repeat steps, each workflow calls the modules again. No shared workflow is extracted.
- **Transactions:** writes across several modules go in `runInTransaction`, opened by the workflow, with the services called inside it. `runInTransaction` joins the transaction that is already open, so a nested call adds no savepoint. A transaction holds only Postgres work: calls to R2, Supabase Auth, RevenueCat or any `fetch` go before or after it. Each isolate has a single connection, so the connection and the row locks stay held while the external call waits, and a rollback does not undo the external effect.
- **Data between modules:** the workflow reads from the owning module and passes the data to the other one as an argument. Example: `completeLesson` reads `checkpointService.getMandatoryAnswerStats(userId, lessonId)` and passes it to `progressService.complete(userId, lessonId, stats)`. Types that cross modules go in `utils/<domain>/types.ts`. Those that come from infra go in `infra/`.
- **Checkers:** `<module>Checker`; `check<Condition>OrThrow` throws `BaseError` and `check<Condition>` returns a boolean. If the check needs data, the workflow loads it and passes it in.
- **Caller:** `identityMiddleware` puts the `Actor` on the typed Hono context (`middleware/types.ts`), the controller passes `c.get('actor')` to the workflow as its first argument, and the workflow passes services ids or `actor.user`, never the actor. Services have no `My` in their names. Details in `.claude/rules/supabase-authz-and-routes.md`.
- **Cross-domain queries:** the owning module's repository may JOIN tables from another domain. It is still a single query.
- **`utils/` vs `helpers/`:** code used by several modules goes in `utils/<domain>/`. If only one module uses it, it goes in `modules/<module>/helpers/`. This is checked in review.
- **Errors:** `BaseError(httpStatus, AppErrorCode)`, with no class per error. A new `AppErrorCode` needs three things: the value in `packages/domain/src/errors.ts`, the message in `packages/i18n/src/locales/en/errors.ts` and the entry in `ERROR_MESSAGES` of `apps/mobile/skillin/app/data/domain/errors/getErrorMessage.ts`. `handleError` in `respond.ts` answers a 4xx with `code`, `message` and `data`, and a 5xx with only `code`, `httpStatus` and the Sentry `eventId`: the 5xx goes to Sentry with `BaseError.data` as extra, and the client never sees its message or data. `infra/translateDbError.ts` turns Postgres errors into a `BaseError`: a unique violation is a 409 `CONFLICT` (no pre-check needed), a foreign key to a missing row a 404 `NOT_FOUND` and one still referenced a 409 `CONFLICT`, a check violation and the data errors client input causes (`22001`, `22007`, `22008`, `22021`, `22P02`, `22P05`) a 400 `BAD_REQUEST`. Any other database error, like an overflow in our own SQL, is a 500 that reaches Sentry.
- **External I/O:** everything that is not our Postgres (Supabase Auth, R2, RevenueCat, the JWKS, Sentry) has its client in `infra/<service>.ts` with an explicit deadline, and modules call that infra function. HTTP goes through `fetchExternal(input, { ...init, deadlineMs })`, and the body is read with `readExternalJson` inside the same deadline. An SDK that does not use `fetch` gets its own timeouts and a single attempt, so they bound the whole call (R2: 5 s to connect, 15 s idle). An SDK that retries on its own is answered with a final error: auth-js retries a failed token refresh for up to 30 s, so `infra/supabase.ts` turns a fetch failure or a gateway status (502, 503, 504, 52x, 530) into a 500 it does not retry. A timeout, a network failure, an upstream 5xx or an answer that does not parse or match its schema ends in `serviceUnavailable()` from `infra/serviceUnavailable.ts`, a `BaseError(503, SERVICE_UNAVAILABLE)`; the infra function decides what an upstream 4xx means. Sentry is the one client on the global `fetch`: its transport takes no `fetch`, `flush(2000)` bounds it, and a deadline there would report Sentry's own timeouts to Sentry.
- **503 passes through:** code that turns a failure into a 4xx or a boolean (`tryCatch` then `BAD_REQUEST`, `.catch(() => false)`) lets `SERVICE_UNAVAILABLE` through, so an outage never reads as a wrong password, a missing file or an invalid token. A 401 logs the mobile user out. Best-effort cleanups (`deleteAuthUserById`, `deleteStoredMedia`, `deleteReplacedObject`) keep swallowing it and report to Sentry, and `syncMyPremium` answers the stored entitlement when RevenueCat fails. Deleting the caller's own account is not a cleanup: `deleteMe` deletes the `users` row first (its foreign key to `auth.users` blocks the other order), then the auth user, and lets that failure through as a 5xx, so the call never answers 200 while the auth user still exists.
- **Work finishes before the response:** there are no queues yet, so nothing runs after responding.
- **New external integration:** its client goes in `infra/<service>.ts` as above, and its library gets an entry in `EXTERNAL_CLIENTS` of the config, scoped to that file.

## Lint config changes

Read `references/lint-config.md` before adding a folder to `_shared`, an external client or a `deno.json` alias, or before touching `supabase/eslint.boundaries.config.js` or `supabase/eslint-rules/`.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `@shared/*` imports fail the last policy: `El alias @shared no resolvió: falta en supabase/functions/tsconfig.lint.json.` | A `deno.json` alias is missing from `paths` in `supabase/functions/tsconfig.lint.json`, so the import is treated as an external package | Add the alias to `paths` in `tsconfig.lint.json` |
| `no-unknown-files` flags a new folder in `_shared`, and imports to it are rejected | The folder is not declared as an element in `supabase/eslint.boundaries.config.js` | Declare it as an element and place it in the graph, following `references/lint-config.md` |
| `no-restricted-imports`: `Postgres va en un *.repository.ts.` | A service, workflow, checker, util or controller imports `drizzle-orm` or `pg` | Move the query into the owning module's `*.repository.ts` |
| `no-restricted-imports`: `<cliente> solo se usa desde infra/<archivo>.ts...` | Code outside the infra file that owns the client imports `@supabase/*`, `@aws-sdk/*`, `jose` or `@sentry/*` | Call the function of that infra file; a new call goes in that file, with its deadline |
| `no-restricted-imports`: `Un *.repository.ts solo habla con Postgres...` | A repository imports an external client, `fetchExternal`, `infra/r2.ts` or anything outside Postgres, types and its own module | Call the infra function from the service and keep the repository on Postgres |
| `no-restricted-globals` on `fetch` or `WebSocket`, or `no-restricted-properties` on `globalThis.fetch`, `self.fetch` or `Deno.connect` | Code calls the global `fetch` or opens its own socket, which has no deadline | Call `fetchExternal` with `deadlineMs` inside the infra client |
| `no-restricted-properties` on `waitUntil` | Work is scheduled to run after the response | Await it before responding |
| `skillin/no-dynamic-import` | An `import()` expression, which `no-restricted-imports` and boundaries do not check | Import statically at the top of the file |
| `no-restricted-syntax` on `Date.now()`, `new Date()`, `throw new Error` or `try/catch` | The clock is I/O, errors are `BaseError`, and `try/catch` is replaced by `tryCatch` | Call `now()` from `infra/clock`, throw `BaseError(httpStatus, AppErrorCode.X)`, and use `tryCatch` / `tryCatchSync` from `@skillin/utils` |
| `no-restricted-properties`: `Las transacciones se abren solo con runInTransaction de infra/db.ts.` | Code calls `.transaction(` on a db or transaction object. That transaction is invisible to `getDb()`, so any query that goes through `getDb()` waits for the single connection the transaction holds until the pool times out | Wrap the block in `runInTransaction` and call `getDb()` inside it |
| `boundaries/dependencies`: `Un workflow no importa otro workflow.` | A workflow reuses steps by importing another workflow | Call the modules again from each workflow (see "Repeated sequences" above) |
| `skillin/one-workflow-per-handler` on a controller method | The handler calls two workflows | Put the steps in one workflow function and call only that one from the handler |
| `no-restricted-syntax`: `El Response se arma solo en respond.ts...` | A controller, middleware or route table calls `new Response`, `Response.json`, or `json` / `text` / `body` on the Hono context, whatever its name (`c`, `ctx`) | Answer with a `respond.*` function; add one to `respond.ts` if the shape is new |
| `@typescript-eslint/consistent-type-assertions`: `Do not use any type assertions` | An `as` cast (`as const` is allowed) | Use a type guard, a Zod parse, `satisfies`, a typed API or a narrower type. A DB enum column gets the domain enum by passing its members to `pgEnum` |
| `@typescript-eslint/no-floating-promises` or `skillin/no-detached-promise-chain` | A promise or a Drizzle query is not awaited, is discarded with `void`, or ends in a detached `.catch` / `.then` | `await` it or `return` it; nothing runs after the response |
| `max-lines-per-function` | A function has more than 80 lines | Split it into helpers or workflow steps |
| `deno install`: `The lockfile is out of date` | `deno.json` changed and `deno.lock` did not | Run `deno install --config supabase/functions/deno.json` and commit `deno.lock` |

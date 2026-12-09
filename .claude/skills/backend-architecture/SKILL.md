---
name: backend-architecture
description: Backend architecture and folder layout of apps/api (long-lived Node + Express server and BullMQ worker). Use ALWAYS when creating, moving or refactoring code in apps/api, adding an endpoint, a job, a use case, a module or an external integration, deciding where a file goes, reviewing a backend PR, or when a boundaries lint error appears, even if the request does not mention "architecture".
---

# Backend architecture

Layers `routes / jobs → controllers → workflows → modules → infra/utils`, per-entity checkers, Postgres only in repositories, external clients only in `infra/` with a deadline, `BaseError` with `AppErrorCode`, and boundaries enforced by `eslint-plugin-boundaries` plus custom rules. The runtime is a long-lived Node process with two entry points, `server` and `worker` (ADR 0001); the layers and the lint come from Skillin', the runtime does not.

**The lint is the source of truth.** Layers, imports, I/O, Express, the clock, `process.env`, timers, `throw`, `try/catch`, transactions opened outside `runInTransaction`, external clients imported outside their `infra/` file, the global `fetch`, raw sockets, a dynamic `import()`, file and export names, the `index.ts` gate, pure checkers, the one-workflow-per-handler rule, a response built outside `respond.ts`, type assertions (`as`), floating or fire-and-forget promises and functions over 80 lines are all flagged by `npm run lint --workspace=@clinai/backend` (part of `npm run all:lint`, which runs in pre-commit and CI). The lint runs with types through `apps/api/tsconfig.json`. Write the code, run the lint and fix the design when it fails. Never add an exception to the config to make it pass.

This skill keeps only what the lint cannot see.

## Map

```text
apps/api/
  eslint.config.js, eslint-rules/        the boundaries lint and its custom rules
  src/
    server.ts                            entry: Express app, middleware, route tables, listen
    worker.ts                            entry: BullMQ workers, one per queue, wired to job handlers
    routes/<domain>.routes.ts            route table: middleware + controller method
    jobs/<queue>.job.ts                  job handler: parses the payload with Zod, calls a workflow (the controller of the worker)
    controllers/<domain>.controller.ts   parses with @clinai/api, calls a workflow, responds with respond
    middleware/, respond.ts
    workflows/<domain>.ts                one use case per exported function; the only place that combines modules
    modules/<module>/
      index.ts                           exports service, checker and public types
      <module>.service.ts | .checker.ts | .repository.ts
      types.ts | constants.ts
      helpers/                           what only this module uses
    infra/                               env, db, runInTransaction, clock, identity/ (Actor), queue, crypto,
                                         external clients: fetchExternal, r2, claude, medgemma, hce, appointments
    schema/                              Drizzle schema
    utils/<domain>/                      pure code used by several modules
```

The same domain name in every layer: `preConsultation.controller.ts`, `workflows/preConsultation.ts`, `modules/preConsultation/`. Domain names come from `docs/GLOSSARY.md`. Entities live in `@clinai/domain`, and HTTP contracts and Zod schemas in `@clinai/api`. Imports across layers use the `@backend/*` alias with the `.ts` extension.

## Rules the lint does not see

- **Always go through a workflow**, even when the use case touches a single module. One that only forwards the call is expected: `export const getAppointment = (id: Appointment['id']) => appointmentService.getById(id);`.
- **Repeated sequences:** if two use cases repeat steps, each workflow calls the modules again. No shared workflow is extracted.
- **Transactions:** writes across several modules go in `runInTransaction`, opened by the workflow, with the services called inside it. A transaction holds only Postgres work: calls to R2, Claude, MedGemma, the HCE or the queue go before or after it, since a rollback does not undo the external effect and the connection stays held while the call waits.
- **Data between modules:** the workflow reads from the owning module and passes the data to the other one as an argument. Types that cross modules go in `utils/<domain>/types.ts`. Those that come from infra go in `infra/`.
- **Checkers:** `<module>Checker`; `check<Condition>OrThrow` throws `BaseError` and `check<Condition>` returns a boolean. If the check needs data, the workflow loads it and passes it in.
- **Caller:** `identityMiddleware` puts the `Actor` on the typed request locals (`middleware/types.ts`), the controller passes it to the workflow as its first argument, and the workflow passes services ids or `actor.user`, never the actor. Services have no `My` in their names. Authorization by role and by relationship, and auditing, are in `.claude/rules/backend-authz-and-routes.md`.
- **Cross-domain queries:** the owning module's repository may JOIN tables from another domain. It is still a single query.
- **`utils/` vs `helpers/`:** code used by several modules goes in `utils/<domain>/`. If only one module uses it, it goes in `modules/<module>/helpers/`. This is checked in review.
- **Sensitive data (ADR 0003):** level 1 and 2 fields are encrypted with AES-256-GCM in the repository, and DNI and email carry an HMAC blind index for equality lookups. Services and workflows only see plain values. Nothing filters or sorts by an encrypted column in SQL.
- **Data that leaves for an LLM:** everything sent to Claude goes through the pseudonymization module first; `infra/claude.ts` only receives pseudonymized data, and reidentification happens inside ClinAI.
- **Errors:** `BaseError(httpStatus, AppErrorCode)`, with no class per error. A new `AppErrorCode` needs its value in `packages/domain`, its message in `packages/i18n` (es-AR) and its entry in the client's error map. `respond.ts` answers a 4xx with `code`, `message` and `data`, and a 5xx with only `code` and `httpStatus`: the client never sees a 5xx's message or data.
- **External I/O:** everything that is not our Postgres (R2, Claude, MedGemma, the HCE, the appointment system) has its client in `infra/<service>.ts` with an explicit deadline, and modules call that infra function. HTTP goes through `fetchExternal(input, { ...init, deadlineMs })`. An SDK that does not use `fetch` gets its own timeouts and a single attempt (R2: 5 s to connect, 15 s idle). A timeout, a network failure, an upstream 5xx or an answer that does not parse or match its schema ends in a `BaseError(503, SERVICE_UNAVAILABLE)`; the infra function decides what an upstream 4xx means. In development and CI the clients point at `services/mocks` and the MedGemma mock: the clients are always the real ones.
- **503 passes through:** code that turns a failure into a 4xx or a boolean lets `SERVICE_UNAVAILABLE` through, so an outage never reads as a wrong password or a missing record.
- **Work after the response goes to a queue.** A request finishes its work before answering; anything slower (clinical summary, image interpretation, sync with the HCE) is enqueued with `infra/queue.ts` and runs in the worker. Retries with backoff are the common job policy, configured in `infra/queue.ts`. A job handler parses its payload with Zod and calls one workflow, like a controller.
- **Webhooks:** the route verifies the HMAC signature, discards repeated event ids and enqueues; the job applies the change idempotently.
- **The clock:** "now" comes from `infra/clock.ts`. Derived states that depend on time (a pre-consultation is enabled within 24 h of its appointment) are computed when read, not stored by a cron.
- **New external integration:** its client goes in `infra/<service>.ts` as above, and its library gets an entry in `EXTERNAL_CLIENTS` of the config, scoped to that file.

## Lint config changes

Read `references/lint-config.md` before adding a folder to `src/`, an external client or an alias, or before touching `apps/api/eslint.config.js` or `apps/api/eslint-rules/`.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `@backend/*` imports fail the last policy: `El alias @backend no resolvio: falta en apps/api/tsconfig.json.` | The alias is missing from `paths` in `apps/api/tsconfig.json`, so the import is treated as an external package | Add the alias to `paths` |
| `boundaries/no-unknown-files` flags a new folder in `src/`, and imports to it are rejected | The folder is not declared as an element in `apps/api/eslint.config.js` | Declare it as an element and place it in the graph, following `references/lint-config.md` |
| `no-restricted-imports`: `Postgres va en un *.repository.ts.` | A service, workflow, checker, util or controller imports `drizzle-orm`, `pg` or `postgres` | Move the query into the owning module's `*.repository.ts` |
| `no-restricted-imports`: `<cliente> solo se usa desde infra/<archivo>.ts...` | Code outside the infra file that owns the client imports `bullmq`, `ioredis`, `@aws-sdk/*` or `@anthropic-ai/*` | Call the function of that infra file; a new call goes in that file, with its deadline |
| `no-restricted-imports`: `Un *.repository.ts solo habla con Postgres...` | A repository imports an external client, `fetchExternal`, `env` or anything outside Postgres, types and its own module | Call the infra function from the service and keep the repository on Postgres |
| `no-restricted-imports`: `Express solo en server.ts, routes/, controllers/, middleware/ y respond.ts.` | A workflow, module, job or infra file imports `express` | Keep HTTP at the edge; pass plain data down |
| `no-restricted-globals` on `fetch` or `WebSocket` | Code calls the global `fetch` or opens its own socket, which has no deadline | Call `fetchExternal` with `deadlineMs` inside the infra client |
| `no-restricted-globals` on `setTimeout` / `setInterval` / `setImmediate`, or `no-restricted-properties` on `process.nextTick` | Work is scheduled to run after the response | Await it before responding, or enqueue it with `infra/queue.ts` |
| `no-restricted-properties` on `process.env` | Code reads an environment variable outside `infra/env.ts` | Add the variable to the schema in `infra/env.ts` and import `env` |
| `backend/no-dynamic-import` | An `import()` expression, which `no-restricted-imports` and boundaries do not check | Import statically at the top of the file |
| `no-restricted-syntax` on `Date.now()`, `new Date()`, `throw new Error` or `try/catch` | The clock is I/O, errors are `BaseError`, and `try/catch` is replaced by `tryCatch` | Call `now()` from `infra/clock.ts`, throw `BaseError(httpStatus, AppErrorCode.X)`, and use `tryCatch` / `tryCatchSync` from `@clinai/utils` |
| `no-restricted-properties`: `Las transacciones se abren solo con runInTransaction de infra/db.ts.` | Code calls `.transaction(` on a db or transaction object | Wrap the block in `runInTransaction` |
| `boundaries/dependencies`: `Un workflow no importa otro workflow.` | A workflow reuses steps by importing another workflow | Call the modules again from each workflow (see "Repeated sequences" above) |
| `backend/one-workflow-per-handler` on a controller or job method | The handler calls zero or two workflows | Put the steps in one workflow function and call only that one from the handler |
| `no-restricted-syntax`: `La respuesta HTTP se arma solo en respond.ts...` | A controller, middleware or route table calls `json`, `send`, `status`, `cookie`, `redirect`… on the response object, whatever its name | Answer with a `respond.*` function; add one to `respond.ts` if the shape is new |
| `@typescript-eslint/consistent-type-assertions`: `Do not use any type assertions` | An `as` cast (`as const` is allowed) | Use a type guard, a Zod parse, `satisfies`, a typed API or a narrower type. A DB enum column gets the domain enum by passing its members to `pgEnum` |
| `@typescript-eslint/no-floating-promises` or `backend/no-detached-promise-chain` | A promise or a Drizzle query is not awaited, is discarded with `void`, or ends in a detached `.catch` / `.then` | `await` it or `return` it; deferred work goes to a queue |
| `max-lines-per-function` | A function has more than 80 lines | Split it into helpers or workflow steps |

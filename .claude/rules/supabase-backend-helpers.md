---
paths:
  - "supabase/functions/_shared/modules/**/*.ts"
  - "supabase/functions/_shared/utils/**/*.ts"
  - "supabase/functions/_shared/infra/context/**/*.ts"
---

# Module internals (`supabase/functions/_shared`)

Layer graph, Postgres in repositories and external clients in `infra/`, checkers, `OrThrow` naming, `tryCatch` and one-export-per-file: the `backend-architecture` skill (all lint-enforced). This rule covers what the skill leaves out.

- Private helpers and row-to-domain mappers never sit in the same file as the exported `*Service` / `*Repository` object. Each goes in `helpers/<functionName>.ts`, one named export per file (no default).
- Module files: `index.ts` (only entry), `<module>.service.ts`, `<module>.checker.ts`, `<module>.repository.ts`, `types.ts` (row and module types; typed rows come from `@shared/schema`), optional `constants.ts`.
- A service only talks to its own repository, its helpers and `infra/` (an external client such as `infra/r2.ts` or `infra/supabaseAuth.ts` is called from the service, never from a repository). Use cases that need another module go in `workflows/<domain>.ts`, and the workflow passes the data (`progressService.complete(userId, lessonId, stats)`).
- Pure code used by more than one module goes in `utils/<domain>/`, not duplicated.
- A tiny constant or single-line factory inseparable from the service object may stay in the service file. Extract once there is branching, I/O, or more than one caller.
- Caller: there is no request-scoped user. The workflow receives the `Actor` (`infra/identity/types.ts`) from the controller and passes services ids or `actor.user` (`supabase-authz-and-routes`). `infra/context/` holds only the request-timing `AsyncLocalStorage`.
- Progress bounds live in `@skillin/config` (`INITIAL_LESSON_PROGRESS`, `MAX_INCOMPLETE_LESSON_PROGRESS`, `COMPLETE_LESSON_PROGRESS`); never redefine `0` / `99` / `100`.

---
paths:
  - "apps/api/src/modules/**/*.ts"
  - "apps/api/src/utils/**/*.ts"
---

# Module internals (`apps/api/src`)

Layer graph, Postgres in repositories and external clients in `infra/`, checkers, `OrThrow` naming, `tryCatch` and one-export-per-file: the `backend-architecture` skill (all lint-enforced). This rule covers what the skill leaves out.

- Private helpers and row-to-domain mappers never sit in the same file as the exported `*Service` / `*Repository` object. Each goes in `helpers/<functionName>.ts`, one named export per file (no default).
- Module files: `index.ts` (only entry), `<module>.service.ts`, `<module>.checker.ts`, `<module>.repository.ts`, `types.ts` (row and module types; typed rows come from `@backend/schema`), optional `constants.ts`.
- A service only talks to its own repository, its helpers and `infra/` (an external client such as `infra/r2.ts` or `infra/claude.ts` is called from the service, never from a repository). Use cases that need another module go in `workflows/<domain>.ts`, and the workflow passes the data as arguments.
- Encrypted fields (ADR 0003) are encrypted and decrypted in the repository, so services and workflows only see plain domain values.
- Pure code used by more than one module goes in `utils/<domain>/`, not duplicated.
- A tiny constant or single-line factory inseparable from the service object may stay in the service file. Extract once there is branching, I/O, or more than one caller.
- Caller: there is no request-scoped user. The workflow receives the `Actor` (`infra/identity/types.ts`) from the controller and passes services ids or `actor.user` (`backend-authz-and-routes`).
- Business constants (the 24 h window, the 5 login attempts) live in `@clinai/config`; never redefine them in a module.

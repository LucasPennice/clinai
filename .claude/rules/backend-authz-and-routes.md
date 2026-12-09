---
paths:
  - "apps/api/src/**/*.ts"
  - "packages/config/src/endpoints.ts"
  - "packages/config/src/pathSegments.ts"
---

# Backend authz and self routes (`apps/api`)

Layering lives in the `backend-architecture` skill. This rule covers identity, caller-dependent methods, ownership and the relationship checks of ClinAI's roles.

## Identity

- Authenticated routes list `authMiddleware, identityMiddleware` explicitly on each route (`src/middleware/auth.middleware.ts`); no spread helper unless the user asks.
- `authMiddleware` verifies the access JWT once and stores the `AuthUser` on the typed request locals. `identityMiddleware` builds the `Actor` (`{ user, roles }` plus the ids that define its relationships, `src/infra/identity/types.ts`) and stores it too; a token whose user no longer exists, is blocked or inactive answers 401 before the controller runs. `authMiddleware` is the only place that verifies the access token, and `identityMiddleware` the only place that builds the `Actor`.
- The locals are typed in `src/middleware/types.ts`. A controller imports only types from that file (lint). Typing the locals does not make Express require `identityMiddleware`: every handler that reads the actor must list both middlewares on its route.
- The controller passes the actor to the workflow as the first argument: `getPreConsultationSummary(actor, appointmentId)`. Controllers still parse, call one workflow, respond.
- The workflow passes each service only the data it needs (`actor.user.id`, the doctor or patient id). Services and checkers never receive the `Actor` or the `AuthUser`; the lint forbids `infra/identity/` in modules.
- Decisions that depend on the caller (role, ownership, the doctor–patient relationship) are made in the workflow or a checker with plain data.
- Job handlers and webhooks call the same services with ids; nothing builds a fake actor.

## Authorization by role and by relationship

- Role alone never grants access to clinical data. A doctor reads a patient's data only through an appointment of that doctor; a patient reads only their own pre-consultations; the admin reads only aggregated indicators.
- The workflow loads the appointment (or the resource that leads to it) and a checker asserts the relationship: `appointmentChecker.checkDoctorOwnsAppointmentOrThrow(doctorId, appointment)`. The error is a 403 with its own `AppErrorCode`, never a 404 that hides it unless the issue says so.
- The block on the AI image interpretation is a backend rule: the workflow refuses to return it until the diagnosis is sealed. The UI hiding it is not enough.
- Every read or write of clinical data is audited in the same workflow (user, action, entity, time, IP/device).

## Caller-dependent service methods

A service method never resolves the caller; its signature takes the ids it works on.

- No `My` / `Me` / `Mine` in service names: `preConsultationService.getByAppointment(appointmentId)`, `appointmentService.listByDoctor(doctorId, range)`.
- Route paths (`/me`), controller methods and workflow functions keep `My` / `Me` when the caller defines which data is touched: `getMyAppointments`, `getMyAgenda`. No `My` when a request id identifies the resource: `getPreConsultation`, `sealDiagnosis`.
- Helpers and checkers keep explicit ids.

## `/me` routes

Prefer self-scoped paths (`GET /appointments/me`). Register `/me` before `/:id` so `me` is not captured as an id. Inherently self writes stay without `/me` and still use the session actor.

## Domain ids

Type entity ids as indexed domain fields (`User['id']`, `Appointment['id']`, `PreConsultation['id']`).

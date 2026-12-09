---
paths:
  - "supabase/functions/**/*.ts"
  - "packages/config/src/endpoints.ts"
  - "packages/config/src/pathSegments.ts"
---

# Backend authz and self routes (`supabase/functions`)

Layering lives in the `backend-architecture` skill. This rule covers identity, caller-dependent methods and ownership.

## Identity

- Authenticated routes list `authMiddleware, identityMiddleware` explicitly on each route (`_shared/middleware/auth.middleware.ts`); no spread helper unless the user asks.
- `authMiddleware` verifies the JWT once and stores the `AuthUser` with `c.set('authUser', …)`. `identityMiddleware` builds the `Actor` (`{ user, authUserId, isAnonymous, roles }`, `_shared/infra/identity/types.ts`) with `resolveActor`: JWT profile first with 0 queries, else 1 query by `authUserId`, else 401 `USER_NOT_FOUND` before the controller runs. It stores it with `c.set('actor', …)`. `authMiddleware` is the only place that verifies the caller's JWT, and `identityMiddleware` is the only place that builds the `Actor`. `roleMiddleware` reads `c.get('authUser')`.
- The Hono env is typed in `_shared/middleware/types.ts`: `AuthEnv` (`authUser`) for routes with only `authMiddleware`, `ActorEnv` (`authUser`, `actor`) for routes with `identityMiddleware`. Controllers type the context as `Context<ActorEnv>` (or `Context<AuthEnv>`) and read `c.get('actor')` (or `c.get('authUser')`), with no casts. A controller imports only types from that file (lint). `Context<ActorEnv>` does not make Hono require `identityMiddleware`: a route that leaves it out type-checks and answers 500, so every handler that reads `c.get('actor')` must list `authMiddleware, identityMiddleware`.
- The controller passes the actor to the workflow as the first argument: `upsertMyProgress(c.get('actor'), data)`. Routes without `identityMiddleware` pass `c.get('authUser')` (`getMyUser`, `getOrCreateAnonymousMe`, `completeMyProfile`). Controllers still parse, call one workflow, respond.
- The workflow passes each service only the data it needs: `actor.user.id`, `actor.authUserId`, or `actor.user` when the service reads more fields (`featureFlagService.isEnabled(key, actor.user)` reads `isBetaTester`). Services and checkers never receive the `Actor` or the `AuthUser`; the lint forbids `infra/identity/` in modules.
- Decisions that depend on the caller (anonymous or not, ownership, the admin bypass) are made in the workflow or a checker with plain data: `actor.isAnonymous`, `actor.roles`, `actor.user.id`.
- Crons, scripts and webhooks call the same services with ids; nothing builds a fake actor.

## Caller-dependent service methods (`byUser` / `byId`)

A service method never resolves the caller; its signature takes the ids it works on.

- No `My` / `Me` / `Mine` in service names: `progressService.getByUser(userId)`, `getStatsByUser(userId)`, `deleteByUserAndLesson(userId, lessonId)`, `enrollmentService.unenroll(userId, courseId)`, `userService.delete(id)`.
- One method per operation, byId by default. A route on the caller's own data calls the byId method with `actor.user.id`; no `My` sibling next to it.
- Route paths (`/me`), controller methods and workflow functions keep `My` / `Me` when the caller defines which data is touched: `getMyProgress`, `getMyStats`, `getMyEnrollments`, `deleteMyProgressByLesson`, `unenrollMe`, `deleteMe`, `getMyFeatureFlags`. No `My` when a request id identifies the resource: `generateVideoUploadUrl`, `getLessonSession`, `submitCheckpointResponse`, `enroll`.
- Helpers and checkers keep explicit ids (`userId`, `appUserId`).

## `/me` routes

Prefer self-scoped paths (`GET /progress/me`, `/progress/me/stats`, `/progress/me/course/:courseId`, `GET /enrollments/me`, `DELETE /enrollments/me/course/:courseId`). Register `/me` before `/:id` so `me` is not captured as an id. Inherently self writes (`POST /progress`, `POST /progress/complete`, `POST /enrollments`) stay without `/me` and still use the session actor.

Replacing a `…/user/:userId/…` route: keep the old Hono route and handler marked `@deprecated`, remove its client wiring (`packages/api`, `endpoints.*` helpers, mobile hooks), and follow the `api-endpoint-compatibility` skill. Deprecated handlers keep using the path `userId` without self-checks unless the user asks.

## Ownership checks live in workflows

| Case | Assert? |
|------|---------|
| `/me`, or a write forced to `actor.user.id` | No: scope is already the session |
| `GET\|DELETE /:id` (resource id ≠ user) | Yes: the workflow loads the row with the service, then `progressChecker.checkCallerOwnsProgressOrThrow(actor.user.id, row.userId)` (`getOwnProgress` in `workflows/progress.ts`), or the service takes the `userId` and scopes the query to a 404 (`lessonService.getVisibleById(id, userId)`) |
| Deprecated `/user/:userId` | No, unless the user asks |

Controllers never assert ownership. Prefer a `check*OrThrow` in the module's checker over ad-hoc throws.

## Domain ids

In `supabase/functions/_shared`, type entity ids as indexed domain fields (`User['id']`, `Lesson['id']`, `Progress['id']`). `AuthUser.id` stays `string`: the Supabase Auth subject is not the app `User.id`.

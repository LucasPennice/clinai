---
name: api-endpoint-compatibility
description: Keep the API contract between apps/api and the ClinAI app consistent when endpoints change — never shrink or delete a route without asking, and change both sides of @clinai/api in the same PR. Use when adding, modifying, removing, deprecating, or versioning API endpoints, DTOs, routes, repositories, or services that the app or Postman depend on.
---

# API endpoint compatibility

ClinAI has no production clients yet: the API and the app are built from `main` together, and the prototype runs as one deployment. The contract still matters, because the app, the API and the Postman suite share it through `@clinai/api` and `@clinai/domain`, and parallel issues build on it.

## Hard rule — ask before breaking the contract

**Before** deleting an endpoint, removing response fields, renaming paths or params, or tightening a request schema that another open issue or the app already uses:

1. **Stop** and ask the user, naming the callers (app hooks, Postman requests, open PRs).
2. If approved, change both sides in the same PR: the route in `apps/api`, the schema and DTO in `packages/api` / `packages/domain`, the app's hooks and callers, and the Postman requests of every folder that touches it.
3. If an open PR of another issue depends on the old shape, comment on its issue (in Spanish) with the change and the PR that makes it.

If unsure whether a change is breaking → **ask**.

## Compatibility policy

| Change | Action |
|--------|--------|
| Add fields / return more data | OK — no ask required |
| Return less data / remove fields | Ask first; then update every caller in the same PR |
| Endpoint no longer needed by the app | Ask first; delete the route, its client wiring and its Postman requests together |
| Need a different shape | Change it in place, with every caller in the same PR, once approved |

## Request fields

Request schemas in `packages/api/src/schemas` (bodies and query) are `z.strictObject`: a key the schema does not list is a 400 `SCHEMA_ERROR` whose `data.fields` names that key. New request schemas are strict too; only third-party payloads (the appointment system's webhooks, HCE and MedGemma responses) and stored data stay `z.object`.

## Once the pilot is deployed

When a build of the app is installed on devices that cannot be updated at once, removing or shrinking a live route stops being safe in one PR: keep the old route working, mark it `@deprecated` with the issue that tracks its removal, and delete it only when no supported app version calls it. Propose that process to the user when the pilot deployment is planned.

## What not to do

- Do not delete a route "because the app no longer uses it" without checking Postman and the open PRs.
- Do not strip fields from a response to "clean up" without asking.
- Do not keep dead client API methods "for symmetry" with a deleted route.

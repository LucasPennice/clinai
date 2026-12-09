---
name: api-endpoint-compatibility
description: Enforce production-safe API endpoint changes — never delete or shrink a live backend route without asking; prefer deprecation under supabase/; frontend client code can be removed. Use when adding, modifying, removing, deprecating, or versioning API endpoints, DTOs, edge function routes, repositories, or services that could break production clients.
---

# API endpoint compatibility (prod-safe changes)

## Hard rule — ask before breaking prod

**Before** deleting a **backend** endpoint, removing response fields, renaming paths/params in a breaking way, or otherwise changing a contract that clients in production may still call:

1. **Stop** — do not remove or shrink the live contract in this PR.
2. File a `breaking-change` tracker with Expand and Contract sub-issues (`Expand: #n` / `Contract: #n`) and an `App version: X.Y.Z` line: the first app version that no longer uses the old shape (`backend-only` if no app ever used it). Attach it to the SKL feature issue (sub-issue or `SKL-XXX` in the tracker title) so CI can infer it from the branch name. Branch as `SKL-XXX-…`.
3. Ship **Expand** first (new shape + dual-write / keep the old route). CI still requires both work tickets even on an additive PR.
4. Delete or shrink only in **Contract**, after the lower of production `min_supported_version` and `beta_min_supported_version` meets the gate. Label that PR `contract`. That version is the proof that no supported app still calls the old shape.
5. Promotions are gated per environment: a PR into `release` (dev project), `staging` or `main` (production) fails while that environment's `min_supported_version` or beta `min_supported_version` is below the App version of a contract PR it carries (the highest App version among the trackers CI reaches from that PR), or below the `remove-when` of a `@deprecated` marker it deletes (`scripts/ci/promotion-version-gate.mjs`). Raise both in that environment's `app_version_policies` before promoting. Merge promotions with a merge commit; CI follows squash- and rebase-merged ones through their head commit.

If unsure whether a change is breaking → **ask**, then file the tracker. Do not tick a PR checkbox or paste `#n` on the PR body.

## Compatibility policy

| Change | Action |
|--------|--------|
| Add fields / return more data | OK — no ask required |
| Return less data / remove fields | **New endpoint version** (do not shrink the existing one) |
| Endpoint no longer needed by app | Keep **backend** route; mark `@deprecated`; hard-delete in Contract after the version gate |
| Need a different shape | New path/version; leave old backend route working (optionally deprecated) |

Extra fields on an existing response are fine. Returning **fewer** fields than before is a **breaking** change → new version, not an in-place shrink.

## Request fields

Request schemas in `packages/api/src/schemas` (bodies and query) are `z.strictObject`: a key the schema does not list is a 400 `SCHEMA_ERROR` whose `data.fields` names that key. New request schemas are strict too; only third-party payloads (the RevenueCat webhook) and stored or upstream data stay `z.object`.

- **Adding a field:** the backend that lists it deploys before any client sends it, since an older backend rejects the key.
- **Removing or renaming a field is a contract**, done in this order:
  1. Ship an app version that stops sending the field.
  2. Raise `min_supported_version` and `beta_min_supported_version` to that version.
  3. Only then remove the field from the schema.

  Until step 3 the schema keeps accepting the field as optional, marked `@deprecated` with `remove-when: min_supported_version >= X.Y.Z` (the version from step 1) and `tracking:`.

## What to keep when deprecating

**Only keep the live HTTP surface under `supabase/`** (route, controller, service, repository — and `pathSegments` if the route uses them).

**Do not** keep frontend/client wiring for a deprecated endpoint:

- Remove `packages/api` repository/service methods
- Remove `packages/config` `endpoints.*` client paths (keep `pathSegments` if supabase still routes with them)
- Remove mobile/web API hooks and callers
- Prefer typing responses as the current shared DTO (e.g. `CourseListItemDto`) — no need for a separate deprecated DTO alias in `packages/domain` just for the old endpoint

## Deprecation checklist (backend only)

When retiring app usage of an endpoint without deleting the prod route:

- [ ] Keep `supabase/` route + controller + service + repository wired and returning a valid payload
- [ ] Mark with `@deprecated`, a short note (prefer X / same as Y), `remove-when: min_supported_version >= x.y.z` (or `remove-when: backend-only`) and `tracking: https://github.com/Skillin-Inc/SkillinMVP/issues/<n>` pointing at the open `breaking-change` issue; `scripts/ci/deprecated-markers.mjs` fails the PR without them
- [ ] Prefer implementing deprecated handlers via the newer code path when shapes match (avoid divergent queries)
- [ ] Delete frontend client methods/hooks/endpoints for that route
- [ ] Do **not** remove the supabase route until the Contract ticket, after the lower of `min_supported_version` and `beta_min_supported_version` meets the gate

## New version (when returning less or a different contract)

1. Add a new route/path under `supabase/` — do not overwrite the old contract.
2. Wire new frontend client → repository → service → hook as usual (see [api skill](../api/SKILL.md)).
3. Leave the previous **supabase** endpoint intact (deprecate if nothing should call it for new work).
4. Delete the old backend version only in the Contract ticket, after the lower of `min_supported_version` and `beta_min_supported_version` meets the gate.

The live list of deprecated and removed routes is `docs/features/deprecated-api-endpoints.md`; update it in the same PR.

## What not to do

- Do not delete prod **supabase** endpoints in an Expand PR “because the app no longer uses them”.
- Do not strip fields from a live response to “clean up” without Expand then Contract.
- Do not assume mobile-only or “unused” means safe to remove the backend route — `min_supported_version` is the gate.
- Do not keep dead frontend API methods “for symmetry” with a deprecated backend route.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| CI `deprecated-markers` fails: `@deprecated needs "remove-when: ..."` or `needs "tracking: ..."` | The `@deprecated` marker lacks `remove-when:` or `tracking:` (`scripts/ci/deprecated-markers.mjs`) | Add `remove-when: min_supported_version >= x.y.z` (or `remove-when: backend-only`) and `tracking: https://github.com/Skillin-Inc/SkillinMVP/issues/<n>` to the marker |
| CI `deprecated-markers` fails: `it must be an open issue labeled breaking-change` | `tracking:` points at a closed issue or one without the `breaking-change` label | Point `tracking:` at the open `breaking-change` tracker for this change |
| CI `breaking-change` fails: `could not infer an open issue labeled breaking-change` | The PR is contract-shaped and no tracker is reachable from the `SKL-*` branch, PR title, commits or a `#n` link | File the `breaking-change` tracker, attach it to the SKL feature issue, and branch as `SKL-XXX-…` |
| CI `breaking-change` fails: `This PR looks like a contract; label it contract` | The PR removes, renames or tightens a live contract | In an Expand PR, restore the old route or fields; in the Contract PR (gate met), add the `contract` label |
| CI `breaking-change` fails: `is missing work tickets: Expand and Contract` | The tracker does not list both work tickets (required even on an additive PR) | Add both as sub-issues and list `Expand: #n` / `Contract: #n` on the tracker |
| CI `breaking-change` fails: `Tracker #n has no App version: X.Y.Z line` (or `declares App version: ...`) | The PR is a contract (contract-shaped or labeled `contract`) and its tracker has no valid three-number `App version:` line | Add `App version: X.Y.Z` to the tracker body: the first app version that no longer uses the old shape |
| CI `Promoted contracts fit supported app versions` fails: `needs app version X; <env> still supports Y` | A contract PR or a deleted `@deprecated` marker in the promotion needs a newer app than the target environment still supports (the lower of `min_supported_version` and beta) | Raise `min_supported_version` and `beta_min_supported_version` for that environment. A contract PR whose merge commit is reverted inside the promotion does not count; if it was undone another way, remove the `contract` label from that merged PR and re-run the job |
| CI `Promoted contracts fit supported app versions` fails: `cannot resolve its breaking-change tracker`, `could not read the ... app version policy` or `no usable minimum` | The gate fails closed: a merged contract PR links no tracker, or the policy endpoint is down or has no minimum | Link the tracker (`#n`) in the merged PR's body, or fix the environment's `app_version_policies` row, then re-run the job |
| CI `Promoted contracts fit supported app versions` fails: `#n: tracker #m has no App version: X.Y.Z line` | A merged contract PR in the promotion reaches tracker `#m`, which has no valid `App version:` line (closed trackers may keep the old `Contract gate: min_supported_version >= X.Y.Z` line instead) | Add `App version: X.Y.Z` to tracker `#m`, then re-run the job |
| CI `Promoted contracts fit supported app versions` fails: `No merged contract PR in this promotion explains: ...` | The promotion's diff is contract-shaped but no merged PR it carries is labeled `contract` | Label the merged PR that made the change `contract`, link its tracker in that PR's body, then re-run the job |

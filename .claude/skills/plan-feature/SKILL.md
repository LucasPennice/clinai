---
name: plan-feature
description: >-
  Feature planning and GitHub issue creation (SKL-XXX tickets) for SkillinMVP.
  Use when the user mentions planning, spec, scope, ticket, feature design, RFC,
  technical design, stress-test, or wants to break down what to build for a feature.
  Also trigger for /plan-feature or when they say "plan", "spec", "scope", "ticket",
  or "what do I need to build for X".
---

# Plan feature

Senior product-engineer planning for **SkillinMVP**. Lifecycle: plan → build → validate → share. This skill owns **plan** and publishes the SoT as a **GitHub Issue**.

## Stack (do not rediscover)

- Mobile: Expo React Native — `apps/mobile` (Unistyles, i18n, Maestro E2E)
- API client: `packages/api` (repository → service → hooks)
- Backend: Supabase / PostgreSQL (edge functions, migrations, RLS as applicable)
- Domain types: `packages/domain`
- Do **not** assume SwiftUI or a separate Node/Express app unless the codebase shows it

## Core principles

1. **Product first, tech second.** WHY before HOW: who benefits, what pain, what success looks like.
2. **One issue, one feature (`SKL-XXX`).** Do not merge unrelated features. Hard deps → reference other `SKL-*` / issue numbers explicitly.
3. **Offline when relevant.** If the feature touches client write/sync/consumption, define offline behavior. Otherwise omit or `N/A — reason`. "Doesn't work offline" is valid if stated.
4. **Explore before inventing.** Read existing schema, API routes, screens, and related issues before filling Backend/Frontend. Do not invent tables or endpoints that already exist under another name.
5. **Breaking changes are two tickets, not a PR checkbox.** If the work removes, renames, tightens, or shrinks something production still serves, file a GitHub issue from the `breaking-change` template (label `breaking-change`) plus two sub-issues labeled `expand` and `contract`. Fill `Expand: #n` and `Contract: #n` on the tracker, plus `App version: X.Y.Z` (the first app version that no longer uses the old shape; `backend-only` if no app ever used it): CI fails Contract PRs without it and blocks promotions into `release`/`staging`/`main` until that environment's `min_supported_version` and beta minimum reach it. Backfill/dual-write belong in Expand. Drop/rename/tighten belong in Contract after the lower of production `min_supported_version` and `beta_min_supported_version` meets the gate. CI infers the tracker from the branch `SKL-XXX-…`: it finds the feature issue titled `SKL-XXX` and walks parent, sub-issues, and `#n` in that issue's body — so attach the tracker as a sub-issue of the SKL ticket (or put `SKL-XXX` in the tracker title). Do not ask anyone to tick "Not breaking" or paste `#n` on the PR. Contract PRs need the `contract` label; Expand PRs do not.

## Relationship to other skills

| Need | Skill |
|------|--------|
| Stress-test / interview the plan | `grill-me` skill — offer or run **before** writing the issue |
| Write a sub-issue under an epic | [Sub-issue template](#sub-issue-template) below |
| Report a bug | [Bug template](#bug-template) below |
| Bug still under investigation | Debug first and gather runtime evidence; add the cause to the issue only once it is confirmed |

Do not duplicate grill-me rules here.

## Writing rules (every template)

- **Write only what is strictly necessary.** The team is small and knows the company, the product and the stack. No generic context ("Skillin is…"), no target segment, no sections that restate the obvious.
- **No noise.** Do not mention things that no longer exist or no longer happen, and do not add lines saying that something lives in another ticket or epic.
- **Out of scope** only lists what a reader would reasonably expect this ticket to do. If there is nothing like that, omit the section.
- **Process docs:** `docs/process/development-workflow.docx` is the only source. Cite its sections by name; never reference other process docs.
- **English only**, including drafts written for review before publishing.

## Workflow

1. **Offer grill-me** if scope or decisions are still fuzzy (`grill me`, `stress-test`, or you would otherwise guess). Resolve branches there first.
2. **Clarify** only what the codebase and conversation cannot answer (segment, hard out-of-scope, constraints).
3. **Explore** the repo for current system touchpoints.
4. **Assign ID** `SKL-XXX` — ask if unknown; do not invent a colliding number. Prefer matching an existing epic issue title prefix when updating.
5. **Publish** with `gh` to `Skillin-Inc/SkillinMVP` (`gh` needs `GH_TOKEN=$(gh auth token --user LucasPennice)`):
   - Create: `gh issue create --title "SKL-XXX — Feature name" --body "..."`
   - Put every **new** issue on the board at **Pending General**: `node scripts/ci/set-board-status.mjs <n>`. Do this for epics, features, sub-issues, bugs, breaking-change trackers, Expand, and Contract. Creating the issue alone leaves Status empty.
   - Update existing: `gh issue edit <n> --body "..."` (preserve intent; replace plan sections as agreed). Do not change Status on edits.
6. **Do not** write `docs/features/` or `docs/tickets/` unless the user explicitly asks or wants to iterate on a draft first.
7. After publish, reply with: issue URL, **top 3 risks**, and **open decisions** before coding. If the issue is an epic that should be sliced, offer to write its sub-issues with the [sub-issue template](#sub-issue-template).

## Epic template

An epic is a **high-level overview**: why it exists and what we gain. Risks, decisions, current system, tasks and tests belong in its sub-issues, not in the epic. Do not list the sub-issues in the body: GitHub's sub-issue panel already shows them. A checklist is only for items that are not sub-issues yet (e.g. notes waiting for a future ticket).

```markdown
# Epic name

## Summary

One short paragraph: what is wrong today and what we gain when this is done.

## Out of scope *(only if needed)*

- …
```

## Feature template

Use this only for a single feature ticket that is planned in depth without sub-issues. Every included section must be filled — no `TBD`. If unsure, state the assumption and flag it. Omit sections that do not apply (Backend / Frontend / Offline / Concepts) instead of padding.

Use a **task checklist** under the feature for implementation chunks (monolithic `SKL-XXX`). Do not add a separate "Subtickets" prose section; real child issues use the [sub-issue template](#sub-issue-template) when needed.

```markdown
# SKL-XXX — Feature name

## 1. Product brief

### Problem statement
What user pain does this solve? Be specific. One paragraph max.

### Target segment
Who benefits most and why (e.g. new students, returning learners, teachers, power users).

### User stories
3–5 stories:
- As a [user type], I want [action] so that [outcome].

### Success metrics
3–5 measurable outcomes. Include at least one adoption, one quality, and one engagement metric when the feature is user-facing.

### Out of scope
Explicit list of what this issue will **not** deliver (and what is deferred).

### Implementation checklist
- [ ] …
- [ ] …

## 2. Technical discovery

### Current system interaction
- Database tables / RLS affected
- API endpoints affected
- Frontend screens / features affected
- Services, workers, or shared packages affected

If net-new with no interaction, say so explicitly.

### Dependencies
What must exist first? Link `SKL-*` / issue numbers, or `None — standalone`.

### Technical risks
2–5 risks. For each: risk, likelihood (Low / Medium / High), mitigation.

### Key decisions

| Decision | Options | Recommendation | Why |
|----------|---------|----------------|-----|
| … | … | … | … |

At least 2 rows, or explain why the obvious choice is correct.

## 3. UX / Design

### User flows
Numbered steps for ≥2 flows: happy path + edge/error path. Include decision points.

### UI states
For each new screen/component: Empty, Loading, Populated, Error, and Offline (if offline applies).

### Platform considerations
iOS vs Android only where behavior differs (auth providers, biometrics, permissions, etc.).

### Accessibility
VoiceOver / TalkBack needs; announcements for dynamic content.

## 4. Backend *(omit if no API/DB)*

### Data model changes
SQL for new tables or ALTERs: types, constraints, indexes (+ why), FKs, JSONB examples.

### API endpoints
```
METHOD  /path              -- description
  Request:  { field: type }
  Response: { field: type }
  Errors:   400 (reason), 404 (reason), 409 (reason)
```

### Migrations
Ordered list; note reversible / destructive / slow-on-large-table.

### New services
Jobs, cron, workers: what, when, failure mode.

## 5. Frontend (mobile) *(omit if no mobile UI)*

### New screens
Name + purpose + which user flow.

### Modified screens
Concrete UI/behavior changes.

### Component changes
New: name, purpose, props. Modified: what and why.

### State management
Local vs feature store / Redux vs server cache; invalidation approach.

### Offline behavior *(omit if N/A)*
What works offline / queued / blocked / how UI shows offline.

## 6. Concepts applied *(only if user asks for a system-design / interview angle)*

Map the feature to relevant chapters (e.g. DDIA, System Design Interview). Skip entirely by default.
```

## Sub-issue template

Use this for any issue that has a parent (a task under an epic).

If the user wants to iterate before publishing, draft it in `docs/tickets/<number>-<slug>.md`, then publish with `gh issue edit <n> --body-file <draft>`.

### Rules

- **No "Why", background or context prose.** It is text the reader skips.
- **Summary:** two sentences at most, in plain product language: what the ticket achieves and why it matters. No file paths or mechanics; those go in the tasks.
- **Acceptance criteria:** outcomes someone can verify. ❌ "The team has read the docs" ✅ "Approved by at least one reviewer in the PR".
- **Tests:** only when the ticket implements code. The commands or manual steps to run before closing it, each with its expected result. Omit the section for docs or process tickets.
- **Every task is an instruction.** Reading it must tell you what to do, without other context:
  - Start with a verb: Create, Add, Delete, Run, Move, Replace.
  - Name the exact file, command or place.
  - When it is not obvious, say how you know it worked ("fails if it creates a file").
  - ❌ "Labels `breaking-change`, `contract`" ✅ "Create the GitHub labels `breaking-change` and `contract` (`gh label create`)"
- **Do not copy details that already live in a doc.** Link the doc section and keep the task to one line. No "see X for details" lines under headings: if a task relates to another issue or doc, link it in the task itself.
- **Group tasks as `### Step N: name`** when there are several groups, ordered by when to do them. Not "Stage", not letters.

### Template

```markdown
# Title in imperative form

## Parent

#<epic> — Epic title

## Summary

What this achieves and why it matters, in two sentences.

## Acceptance criteria

- [ ] …

## Tests

- [ ] `command` or manual step: expected result

## Tasks

- [ ] Verb + exact file/command/place (+ how you know it worked)

## Out of scope *(only if needed)*

- …

## Blocked by

#<issue> — title, or None.
```

## Bug template

Use this for bug reports. A bug issue documents what was observed, not why it happens.

### Rules

- **Never include an undiagnosed cause.** No "Root cause", "Suspected causes", "Proposed fix" or hypotheses. A cause goes in only when it is confirmed with evidence from the same environment where the bug was reported; then cite that evidence.
- **Only what the reporter observed.** Do not fill gaps with findings from another environment (e.g. simulator results in a staging bug) and do not invent impact the reporter did not state.
- **Environment:** build (staging, production, dev client), device (physical or simulator, iOS or Android) and screen. Include only what is known; omit unknown fields instead of writing "unknown".
- **Acceptance criteria** are verifiable in the reported environment.

### Template

```markdown
# Short description of the broken behavior

## Bug

What the user sees, in one or two sentences.

## Environment

- App: staging | production | dev client
- Device: physical | simulator — iOS | Android
- Screen: where it happens

## Steps to reproduce

1. …

**Expected:** …
**Actual:** …

## Acceptance criteria

- [ ] …

## Out of scope *(only if needed)*

- …
```

## Tone

- Direct. No filler. Concrete over abstract.
- Tradeoffs: always state what you gain **and** lose.
- Prefer domain vocabulary already used in the repo.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `node scripts/ci/set-board-status.mjs <n>` prints "GitHub token needs project access" | The `gh` token is missing the project scopes | Run `gh auth refresh -s read:project,project`, then `node scripts/ci/set-board-status.mjs <n>` again; do not skip the board step |
| `gh issue create` or `gh issue edit` cannot find `Skillin-Inc/SkillinMVP` | The default `gh` account cannot see the repo | Prefix the call with `GH_TOKEN=$(gh auth token --user LucasPennice)` |
| A contract PR fails CI with "could not infer an open issue labeled `breaking-change`" | CI finds the feature issue titled `SKL-XXX` from the branch and walks its parent, sub-issues and `#n` links, and the tracker is in none of them | Attach the tracker as a sub-issue of the `SKL-XXX` issue, or put `SKL-XXX` in the tracker title |
| CI fails with "is a breaking-change tracker but is missing work tickets" | The tracker has no `expand` / `contract` sub-issues, or no `Expand: #n` / `Contract: #n` lines | Create the two sub-issues labeled `expand` and `contract` under the tracker, and fill `Expand: #n` and `Contract: #n` in its body |
| A contract PR fails CI with "has no `App version: X.Y.Z` line" | The tracker does not declare the first app version without the old shape | Add `App version: X.Y.Z` to the tracker body (`backend-only` if no app ever used the old shape) |

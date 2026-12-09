---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---

Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, read it and state its title before starting: a local ticket is a file under `.cursor/specs/<slug>/tickets/` (named after its GitHub issue number, `Source:` holds the issue URL); an issue number or URL is read with `gh issue view` (repo conventions: `.claude/rules/repo-conventions.md`). If the reference is ambiguous, ask. Set a local ticket's `Status:` to `in-progress` when you start.

Before writing code, read the `.claude/rules/` that match the files you will touch, `docs/client-architecture.md` for the app and the `backend-architecture` skill for `apps/api`: the review will hold the work to them.

## Verification

This repo adds no unit tests (`no-tests` rule). Verify at the seams the spec agreed on, in this order:

1. Lint: `npm run all:lint` from the repo root (structure guards, root ESLint and each workspace's lint), or `npm run lint --workspace=<name>` while iterating.
2. Typecheck: `npm run all:typecheck` from the repo root.
3. Client tickets: drive the flow with Argent on the iOS simulator and on Chromium, then run its Maestro flow on the web build (`maestro-e2e` skill), writing or updating it first; the `run-mobile` skill starts the app and the backend. Backend tickets: run the issue's Postman folder (`npm run test:api:local`, `backend-test-plan` rule). If a tool is not available, say so instead of skipping the step.

Run 1 and 2 regularly while working, and all three once at the end.

## Finish

Invoke the `code-review` skill to review the work, with the branch point as the fixed point.

Commit your work to the current branch, and set a local ticket's `Status:` to `done`.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `npx eslint` from the repo root reports an `apps/mobile` or `apps/api` file as ignored | The root ESLint config ignores the workspaces that have their own config | Run `npm run lint --workspace=<name>`, or `npm run all:lint` |
| `gh issue view` cannot find the repository | The default `gh` account cannot see the repo | Prefix the call with `GH_TOKEN=$(gh auth token --user LucasPennice)` (`.claude/rules/repo-conventions.md`) |
| The Maestro flow cannot reach the app in step 3 | The web build or the backend is not running | Start them with the `run-mobile` skill; if that fails, say so instead of skipping the step |

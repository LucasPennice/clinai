---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---

Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, read it and state its title before starting: a local ticket is a file under `.cursor/specs/<slug>/tickets/` (named after its GitHub issue number, `Source:` holds the issue URL); an issue number or URL is read with `gh issue view` (repo conventions: `.claude/rules/repo-conventions.md`). If the reference is ambiguous, ask. Set a local ticket's `Status:` to `in-progress` when you start.

Before writing code, read `.cursor/docs/CODING_STANDARDS.md`: the review will hold the work to it.

## Verification

This repo adds no unit tests (`no-tests` rule). Verify at the seams the spec agreed on, in this order:

1. Lint the files you touched: `npx eslint <files>` from `apps/mobile` or `apps/web` (from the repo root for `packages/`; `npm run supabase:lint` for `supabase/functions`).
2. Typecheck: `npm run compile` from `apps/mobile`, `npm run typecheck` from `apps/web` (`npx tsc --noEmit` from the repo root when the change reaches `packages/`).
3. Run the ticket's Maestro flow against the running dev build (Maestro MCP `run`, or `maestro test apps/mobile/skillin/e2e/Maestro/<flow>.yaml`), writing or updating it first per the `maestro-e2e` skill; the `run-mobile` skill boots the app. If the simulator or Metro isn't running, tell the user instead of skipping the step. A backend-only ticket replaces this step with its Postman request (`no-tests` rule).

Run 1 and 2 regularly while working, and all three once at the end.

## Finish

Invoke the `code-review` skill to review the work, with the branch point as the fixed point.

Commit your work to the current branch, and set a local ticket's `Status:` to `done`.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `npx eslint` from the repo root reports a `supabase/functions` file as ignored | The root ESLint config ignores `supabase/functions/**` | Run `npm run supabase:lint` for backend files |
| `gh issue view` cannot find the repository | The default `gh` account cannot see the repo | Prefix the call with `GH_TOKEN=$(gh auth token --user LucasPennice)` (`.claude/rules/repo-conventions.md`) |
| The Maestro flow cannot reach the app in step 3 | The simulator or Metro is not running | Tell the user instead of skipping the step; the `run-mobile` skill boots the app |

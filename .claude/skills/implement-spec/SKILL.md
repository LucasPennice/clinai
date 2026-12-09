---
name: implement-spec
description: "Implement the result of /to-spec and /to-tickets in code."
disable-model-invocation: true
---

You have been provided a spec at `.cursor/specs/<slug>/spec.md`, with its tickets in `.cursor/specs/<slug>/tickets/`.

The goal is the entire spec implemented on a single **integration branch**, with every ticket file at `Status: done`.

The tickets are not a list of steps. They are a **task graph** with blocking relationships between them. This means there is always a **frontier** of tickets which are ready to be grabbed: `Status: ready` with every `Blocked by` ticket `done`.

Start every subagent with a fresh context window (Agent tool).

Communication to and from subagents should be sparse. Communicate primarily through **context pointers**: to the spec, tickets, research notes, and previous commits. Don't duplicate information already available via pointers.

**Implementer subagents** should be run in the background where possible for maximum concurrency, up to **N** at once. If the user didn't give N, ask before step 4.

## Steps

1. Read the spec and tickets to understand the task graph.

2. (optional) Use an **exploration subagent** to conduct any exploration required by the tickets - relevant codebase files or external documentation. It saves its markdown notes in `.cursor/specs/<slug>/notes/`, accessible by all future subagents. This lets **implementer subagents** focus on implementation rather than exploration.

3. Create the integration branch from the branch the user is on (name it after the spec slug). Open a draft PR only if the user asks for one, after the first merge in step 5, following the `pr` skill.

4. Use a fresh **implementer subagent** for each frontier ticket, each in its own worktree (`isolation: "worktree"`) on its own branch. Set the ticket to `Status: in-progress`. Each implementer subagent:
   - confirms its worktree is based on the integration branch before starting, and resets onto it if not;
   - prepares the worktree so it can verify: copies `apps/mobile/skillin/.env` (gitignored) from the main checkout, then runs `npm ci` at the root;
   - invokes the `implement` skill and builds the ticket following its **Verification** section (lint and typecheck are mandatory; the Maestro step only when a simulator with the dev build is free, otherwise it reports the flow as written but not run);
   - merges the integration branch tip into its own branch before reporting done.

5. Once an **implementer subagent** completes, merge its work to the integration branch with a **merger subagent**, which re-runs lint and typecheck on the result. Then set the ticket to `Status: done`.

6. If this changes the **frontier** of available tickets, kick off more **implementer subagents** to work on the new tickets, keeping at most N running. This allows for maximum concurrency.

7. Once all tickets are complete, invoke the `code-review` skill on the integration branch. Fix all issues raised by the code review in a single fresh **implementer subagent**.

8. Run the Maestro flows the spec's **Verification** section lists against the integration branch on the dev build, and report any that fail or were never run.

9. If a draft PR exists, mark it ready for review. Otherwise, report the integration branch.

10. Clean up all **implementer subagent** worktrees.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| An implementer worktree is not based on the integration branch (`git merge-base --is-ancestor <integration-branch> HEAD` fails) | The worktree was created from another branch | Before any work, run `git reset --hard <integration-branch>` in that worktree |
| Lint or typecheck fails in a fresh implementer worktree on missing modules, or the app is missing its env values | A new worktree has no `node_modules` and no `apps/mobile/skillin/.env` (gitignored) | Copy `apps/mobile/skillin/.env` from the main checkout into the worktree, then run `npm ci` at the worktree root |
| No simulator with the dev build is free for a ticket's Maestro step | The simulators are busy with other implementers or the user | Report the flow as written but not run, and run it in step 8 against the integration branch |
| The merger subagent hits conflicts merging an implementer branch | The implementer did not merge the integration branch tip after other tickets landed | Have the implementer run `git merge <integration-branch>`, resolve the conflicts, and pass lint and typecheck before it reports done |

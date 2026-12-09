---
name: pr
description: "Use when writing a PR body."
metadata:
  credits:
    skill: show-me
    author: Dex Horthy
    organisation: Humanlayer
    url: "https://github.com/humanlayer/skills/blob/main/plugins/show-me/skills/show-me/SKILL.md"
---

Use this template for writing the PR body. Open or edit the PR with `gh` (`gh pr create --body-file …` / `gh pr edit --body-file …`). Base branch is `main`, or the branch of an open PR this one stacks on (say so in the body). `gh` writes need `GH_TOKEN=$(gh auth token --user LucasPennice)`.

```markdown
Closes #<ISSUE-NUMBER>

## Summary

<diagram, diff-sketch, or tree>

## Evidence

- **Before:** <screenshot/output/failing test run>
  **After:** <screenshot/output/passing test run>

## Merge Danger

**Door:** <one-way or two-way>

<optional: description>

**Blast Radius:** <one-word description>

<optional: potential ramifications of merge>
```

## Sections

Write the PR title and body in English, never Spanish; keep the section headings as in the template. Skip all preambles and keep prose brief. Use the domain language from `docs/GLOSSARY.md`.

Tickets are GitHub issues of `LucasPennice/clinai`, and branches are named `<n>-<slug>`. Put one `Closes #<n>` line per issue at the top, for the number in the branch name and any other issue the PR completes. Issues are written in Spanish; the PR stays in English.

### Summary

Pick the smallest view that makes the key point clear.

- Show logic or an algorithm as pseudocode:

```text
on(save)
  if content is unchanged
    return cached result
  write new content
  return fresh result
```

- Show runtime control flow as a call tree:

```text
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
```

- Show UI structure as a component tree, including state and module boundaries that matter:

```text
<SessionPage> (apps/example/src/routes/session.tsx)
  useSessionEvents()
  <SessionToolbar>
    <RunSkillButton> (packages/ui)
```

- Show file responsibility or a broad refactor as a shallow file tree:

```text
src/
├── commands/       # parses user actions
├── sessions/       # owns session state
└── transport/      # sends API requests
```

- Show component interaction, control flow, or data flow with Mermaid:

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Daemon
    User->>UI: choose command
    UI->>Daemon: send expanded prompt
    Daemon-->>UI: stream result
```

- Use `diff` when the point is what changes and the surrounding shape already exists. Match the diff shape to the topic.

For a component change:

```diff
 <SessionPage>
   useSessionEvents()
   <SessionToolbar>
+    <RunSkillButton />
   <SessionTimeline>
+    <SkillResultCard />
```

For a file-layout change:

```diff
 src/
 ├── commands/
+│   └── show-me.ts       # expands the slash command
 ├── sessions/
-└── transport.ts
+└── transport/
+    ├── client.ts
+    └── stream.ts
```

For a call-tree or call-stack change:

```diff
 submitForm
   createSession
     persistPrompt
+    expandSkillMention
     launchAgent
-  navigateToSession
+  navigateToSession
+    subscribeToEvents
```

For a state or control-flow change:

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

- Show the whole block when most of it is new, when omitted context would hide ownership or order, or when the user needs a copyable target shape:

```ts
function expandSkill(command: string): string {
  const skillName = command.slice(1);
  return `use the ${skillName} skill`;
}
```

#### Guidance

Place each visual next to the short text it supports. Keep only the calls, files, props, states, and boundaries needed to answer the user's current question or the options to resolve the current discussion point.

You may use one of these, you may use several, it is unlikely you will use all of them. Use your judgement and don't overwhelm the user.

### Evidence

Concrete evidence that the change works. Show a before and after.

Screenshots are S-tier - when the environment is set up for it and the change is visual. For the app, take them with Argent on the iOS simulator and on Chromium (web build), before on the base branch and after on this one.

Execution-based evidence is A-tier: the Maestro flow on the web build that walks the change (its name, and that it passes), the Postman folder of the issue in `postman/collections/ClinAI Tests` and its run, lint and typecheck output. There are no unit tests in this repo. If the Argent tools were not available, say so here.

### Merge Danger

Describe whether it's a one-way or two-way door. You can walk back through two-way doors, but not one-way doors. A PR that is cheap to roll back is lower risk. Changes that involve destructive actions or hard-to-reverse decisions are one-way doors.

The blast radius is the potential impact or scope of the changes introduced by this PR. Consider all possibilities. Examples are layout shift, breakages for consumers, mobile responsiveness, etc.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `gh pr create` or `gh pr edit` fails with a permission error | The default `gh` account (`lucaspennice-torem`) can read the repo but not write | Prefix the call with `GH_TOKEN=$(gh auth token --user LucasPennice)` |
| A stacked PR opens against `main` | `gh pr create` without `--base` targets `main` | Pass `--base <blocker branch>`; on an open PR run `gh pr edit <n> --base <blocker branch>` |

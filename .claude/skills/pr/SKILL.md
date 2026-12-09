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

Use this template for writing the PR body. Open or edit the PR with `gh` (`gh pr create --body-file …` / `gh pr edit --body-file …`). Base branch is `dev`: `gh pr create --base dev`. `gh` needs `GH_TOKEN=$(gh auth token --user LucasPennice)`.

```markdown
https://github.com/Skillin-Inc/SkillinMVP/issues/<ISSUE-NUMBER>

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

Write the PR title and body in English, never Spanish; keep the section headings as in the template. Skip all preambles and keep prose brief. Use the domain language from `.cursor/docs/GLOSSARY.md`.

Tickets are GitHub issues titled `SKL-XXX`. Put one issue link per line at the top, one for each `SKL-XXX` key in the branch name and commits; resolve the number with `gh issue list --repo Skillin-Inc/SkillinMVP --search "SKL-XXX in:title"`. Omit the links when there is none.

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

Screenshots are S-tier - when the environment is set up for it and the change is visual. For mobile, take them from the simulator (Argent or Maestro MCP `screenshot`), before on the base branch and after on this one, in light and dark when colors changed.

Execution-based evidence is A-tier: the Maestro flow that walks the change (its name, and that it passes), lint and compile output. There are no unit tests in this repo; API changes are verified with the Postman requests in `postman/collections/Skillin Tests`.

### Merge Danger

Describe whether it's a one-way or two-way door. You can walk back through two-way doors, but not one-way doors. A PR that is cheap to roll back is lower risk. Changes that involve destructive actions or hard-to-reverse decisions are one-way doors.

The blast radius is the potential impact or scope of the changes introduced by this PR. Consider all possibilities. Examples are layout shift, breakages for consumers, mobile responsiveness, etc.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `gh pr create` or `gh pr edit` cannot find `Skillin-Inc/SkillinMVP` | The default `gh` account cannot see the repo | Prefix the call with `GH_TOKEN=$(gh auth token --user LucasPennice)` |
| The PR opens against `main` | `gh pr create` without `--base` targets the repo's default branch, `main` | Pass `--base dev`; on an open PR run `gh pr edit <n> --base dev` |
| An issue link at the top of the body points to the wrong issue | The `SKL-XXX` key is not the issue number | Resolve it with `gh issue list --repo Skillin-Inc/SkillinMVP --search "SKL-XXX in:title"` and link the number it returns |

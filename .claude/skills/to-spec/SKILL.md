---
name: to-spec
description: "Turn the current conversation into a local spec file: no interview, just synthesis of what you've already discussed."
disable-model-invocation: true
---

This skill takes the current conversation context and codebase understanding and produces a spec. Do NOT interview the user; just synthesize what you already know.

The spec is **local only**: `.cursor/specs/<slug>/spec.md` (gitignored, never committed, never published to GitHub). `<slug>` is the GitHub issue number plus a short kebab name when there is one (`12-seal-diagnosis`), otherwise a short kebab name.

## Process

1. Explore the repo to understand the current state of the codebase, if you haven't already. If `docs/GLOSSARY.md` exists, use its vocabulary throughout the spec; respect any ADR in `docs/adr/` touching the area. If they don't exist, proceed silently.

2. Sketch the **verification seams**: the user flows the feature will be verified through, each one a Maestro flow on the web build under `apps/mobile/clinai/e2e/Maestro/` (iOS is checked with Argent). Existing flows should be preferred to new ones. Use the highest seam possible: one flow that walks the feature end to end beats several that poke at pieces. There are no unit tests in this repo.

Check with the user that these seams match their expectations.

3. Write the spec using the template below to `.cursor/specs/<slug>/spec.md`, then give the user the path.

<spec-template>

## Problem Statement

The problem that the user is facing, from the user's perspective.

## Solution

The solution to the problem, from the user's perspective.

## User Stories

A LONG, numbered list of user stories. Each user story should be in the format of:

1. As an <actor>, I want a <feature>, so that <benefit>

<user-story-example>
1. As a student, I want to see my streak on the skill tree, so that I know how many days in a row I have completed a lesson
</user-story-example>

This list of user stories should be extremely extensive and cover all aspects of the feature.

## Implementation Decisions

A list of implementation decisions that were made. This can include:

- The modules that will be built/modified
- The interfaces of those modules that will be modified
- Technical clarifications from the developer
- Architectural decisions
- API contracts
- Specific interactions

Do NOT include specific file paths or code snippets. They may end up being outdated very quickly.

Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, type shape), inline it within the relevant decision and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.

## Verification

- The Maestro flows that verify the feature (new or updated; backend-only behavior is verified with Postman requests in `postman/collections/ClinAI Tests`), each with the user path it walks
- The `testID`s those flows need
- Prior art (similar flows already in the suite)

## Out of Scope

A description of the things that are out of scope for this spec.

## Further Notes

Any further notes about the feature, including the GitHub issue links it came from.

</spec-template>

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `docs/GLOSSARY.md` or `docs/adr/` does not exist | This checkout has no glossary or ADRs | Proceed without them and do not mention it to the user |
| The spec does not show in `git status`, and `git add` refuses it as ignored | `.cursor/*` is gitignored; the spec is local only | Leave it uncommitted and give the user the path `.cursor/specs/<slug>/spec.md` |

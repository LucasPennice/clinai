---
name: prototype
description: Build a throwaway prototype to answer a design question. Use when the user wants to check whether a UI is right before wiring its logic, explore what a screen or component should look like, or sanity-check whether a state model or logic feels right.
---

# Prototype

A prototype is **throwaway code that answers a question**. The question decides the shape.

## Pick a branch

Identify which question is being answered, using the user's prompt, the surrounding code, or by asking if the user is around:

- **"Is this UI right?" / "What should this look like?"** → [UI.md](UI.md). Mount the UI on the real screen in the app, with fake data, and switch between variants from a floating dev-only bar. This is the default in this repo: every ticket with UI answers it before the logic is wired.
- **"Does this logic / state model feel right?"** → [LOGIC.md](LOGIC.md). Build a single shareable HTML file (free-play buttons plus tabbed guided walkthroughs) that pushes the state machine through cases that are hard to reason about on paper, and that a non-developer can drive.

The two branches produce very different artifacts, so getting this wrong wastes the whole prototype. If the question is genuinely ambiguous and the user isn't reachable, default to whichever branch better matches the surrounding code (a store or util → logic; a screen, sheet or component → UI) and state the assumption at the top of the prototype.

## Rules that apply to both

1. **Throwaway from day one, and clearly marked as such.** Work on a throwaway branch `prototype/<slug>`. Locate the prototype code close to where it will actually be used (next to the screen or module it's prototyping for) so context is obvious, but name it so a casual reader can see it's a prototype, not production.
2. **Trivial to run.** A UI prototype runs in the dev client the user already has: open the app, go to the screen. A logic demo is a single HTML file the user double-clicks. Either way, no thinking required to start it.
3. **No persistence, no API.** State lives in memory and data is fake, typed with the real types from `packages/api` / `packages/domain`. No mutations, no network calls.
4. **Skip the polish.** No Maestro flows, no error handling beyond what makes the prototype _runnable_, no abstractions. The point is to learn something fast.
5. **Surface the state.** After every action (logic) or on every variant switch (UI), render the full relevant state so the user can see what changed.
6. **Capture it when done.** Fold any validated decision into the real code, rewritten under the normal rules. Commit the prototype itself to its `prototype/<slug>` branch and leave a pointer to that branch, plus the verdict and the question it settled, in the local spec (`.cursor/specs/<slug>/`) or the GitHub issue. The working branch keeps only the validated decision.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| The prototype answers a different question than the user asked (a logic demo for a look question, or the reverse) | The wrong branch was picked; the UI and logic branches produce very different artifacts | Re-pick from the question: a screen, sheet or component goes to [UI.md](UI.md), a store or util to [LOGIC.md](LOGIC.md); state the assumption at the top of the prototype |
| Variants, fake data or the `PrototypeSwitcher` show up in the working branch's diff | The prototype was built on the working branch instead of `prototype/<slug>` | Commit the prototype to `prototype/<slug>` and keep only the validated decision, rewritten under the normal rules, on the working branch |
| The prototype bar renders outside dev builds | `PrototypeSwitcher` is not gated on `__DEV__` | Render it only when `__DEV__` |

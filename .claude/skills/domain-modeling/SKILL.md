---
name: domain-modeling
description: Build and sharpen Skillin's domain model. Use when discussing codebase terminology, writing or editing the glossary, or recording or editing an ADR.
---

# Domain Modeling

Actively build and sharpen the project's domain model as you design. This is the *active* discipline: challenging terms, inventing edge-case scenarios, and writing the glossary and decisions down the moment they crystallise. (Merely *reading* the glossary for vocabulary is not this skill: that's a one-line habit any skill can do. This skill is for when you're changing the model, not just consuming it.)

## Files

```
.cursor/docs/
├── GLOSSARY.md
└── adr/
    ├── 0001-<slug>.md
    └── 0002-<slug>.md
```

Both are tracked in git (`.gitignore` re-includes `.cursor/docs/`). One single context for the whole repo: mobile, admin and backend share the domain. Create files lazily: only when you have something to write.

## During the session

### Challenge against the glossary

When the user uses a term that conflicts with the existing language in `.cursor/docs/GLOSSARY.md`, call it out immediately. "Your glossary defines 'onboarding step' as X, but you seem to mean Y. Which is it?"

### Sharpen fuzzy language

When the user uses vague or overloaded terms, propose a precise canonical term. "You're saying 'account': do you mean the auth user or the `users` row? Those are different things."

### Discuss concrete scenarios

When domain relationships are being discussed, stress-test them with specific scenarios. Invent scenarios that probe edge cases and force the user to be precise about the boundaries between concepts.

### Cross-reference with code

When the user states how something works, check whether the code agrees (`packages/domain`, `packages/api`, `supabase/functions/_shared/modules`, the feature under `apps/mobile/skillin/app/features`, shared business logic under `apps/mobile/skillin/app/data/domain`). If you find a contradiction, surface it: "Your code completes the whole lesson, but you just said partial completion is possible. Which is right?"

### Update the glossary inline

When a term is resolved, update `.cursor/docs/GLOSSARY.md` right there. Don't batch these up: capture them as they happen. Use the format in [GLOSSARY-FORMAT.md](./GLOSSARY-FORMAT.md).

The glossary should be totally devoid of implementation details. Do not treat it as a spec, a scratch pad, or a repository for implementation decisions. It is a glossary and nothing else.

### Offer ADRs sparingly

Only offer to create an ADR when all three are true:

1. **Hard to reverse**: the cost of changing your mind later is meaningful
2. **Surprising without context**: a future reader will wonder "why did they do it this way?"
3. **The result of a real trade-off**: there were genuine alternatives and you picked one for specific reasons

If any of the three is missing, skip the ADR. Use the format in [ADR-FORMAT.md](./ADR-FORMAT.md).

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| A new glossary or ADR file does not show in `git status` | It was written under `.cursor/` but outside `.cursor/docs/`, the only part `.gitignore` re-includes | Move it to `.cursor/docs/GLOSSARY.md` or `.cursor/docs/adr/` |
| A second `GLOSSARY.md` or a `GLOSSARY-MAP.md` appears elsewhere in the repo | The repo has one single-context glossary | Move its terms into `.cursor/docs/GLOSSARY.md` and delete the stray file |
| Two ADRs share a number | The new number was not taken from the highest existing one | Rename the new ADR to the highest number in `.cursor/docs/adr/` plus one |
| Glossary entries describe implementation, specs or decisions | The glossary was used as a scratch pad | Cut each entry back to what the term is; record a decision that meets the three ADR conditions as an ADR |

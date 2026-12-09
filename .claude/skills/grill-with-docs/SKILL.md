---
name: grill-with-docs
description: A relentless interview to sharpen a plan or design, which also writes the glossary and ADRs as we go.
disable-model-invocation: true
---

Invoke the `grilling` skill and the `domain-modeling` skill, and follow both.

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| Terms get resolved but `.cursor/docs/GLOSSARY.md` stays unchanged | Only the `grilling` skill was followed | Invoke the `domain-modeling` skill too and update the glossary as each term resolves |
| The Skill tool will not start `grill-with-docs` | `disable-model-invocation: true` keeps the model from invoking it | Ask the user to type `/grill-with-docs` |

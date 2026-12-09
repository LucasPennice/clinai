---
paths:
  - "apps/api/**"
  - "drizzle/**"
  - "packages/api/**"
  - "postman/**"
  - "services/**"
---

# Backend features: test plan first

Before implementing a backend feature or change (`apps/api`, `drizzle` migrations, `packages/api` contracts, `services/mocks`, `services/medgemma`, DB driver or config), write the Postman test plan first: in the issue or the PR body when you work from a GitHub issue, otherwise in chat, waiting for the user's OK.

## What the plan lists

Include only the sections that apply, naming concrete endpoints and scenarios.

1. **Automated suite**: Postman requests or folders in `postman/collections/ClinAI Tests` to run, one folder per issue, which ones you add or modify (endpoint, scenario, expected status, `code`, permission cases: another doctor, another patient, a blocked interpretation), and the command `npm run test:api:local`.
2. **Static checks**: `npm run all:lint` and `npm run all:typecheck`.
3. **Behavior parity**, when responses must not change (refactors, driver changes): how before/after bodies are compared (normalized UUIDs and timestamps) and on which endpoints.
4. **Data and migrations**: how the migration and the seed are applied from scratch locally (`docker compose up`).
5. **External services**: what runs against `services/mocks` and the MedGemma mock, and what only the smoke suite against the real Claude and MedGemma can verify.

```text
❌ "I'll implement it and run the tests."
✅ "Folder `#12 Seal diagnosis`: POST /diagnoses/:id/seal by doctor 1 → 200; second seal → 409 DIAGNOSIS_ALREADY_SEALED;
    doctor 2 → 403 APPOINTMENT_NOT_OWNED; GET interpretation before sealing → 403 INTERPRETATION_LOCKED."
```

After implementing, report results against the same plan: what passed, what changed, what could not be verified.

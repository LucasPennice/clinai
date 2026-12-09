---
paths:
  - "supabase/functions/**"
  - "drizzle/**"
  - "packages/api/**"
  - "postman/**"
---

# Backend features: test plan first

Before implementing a backend feature or change (`supabase/functions`, `drizzle` migrations, `packages/api` contracts, DB driver or config), propose the test plan and wait for the user's OK. The plan is agreed when the user confirms it.

## What the plan lists

Include only the sections that apply, naming concrete endpoints and scenarios.

1. **Automated suite**: Postman requests or folders in `postman/collections/Skillin Tests` to run, which ones you add or modify (endpoint, scenario, expected status, key assertions), and the command `npm run test:api:local`.
2. **Static checks**: `npm run supabase:lint` (`deno lint`, `deno check`, boundaries lint).
3. **Behavior parity**, when responses must not change (refactors, performance, driver changes): how before/after bodies are compared (normalized UUIDs and timestamps) and on which endpoints.
4. **Performance**, when the change is about speed: endpoints, scenarios, query counts and latency (0 ms and simulated latency), before and after.
5. **Data and migrations**: checks against existing data before a constraint or backfill (duplicates in dev and prod) and how the migration is applied locally.
6. **Environments**: what runs locally, what needs dev (pooler, secrets, deployed functions), and what you cannot verify.

```text
❌ "I'll implement it and run the tests."
✅ "Add `POST /progress` — completed lesson returns existing row unchanged (200, same completedAt).
    Run the full suite. Diff bodies of checkpoints/response and progress/complete before vs after."
```

After implementing, report results against the same plan: what passed, what changed, what could not be verified.

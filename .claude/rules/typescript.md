---
paths:
  - "apps/**/*.{ts,tsx}"
  - "packages/**/*.ts"
  - "supabase/functions/**/*.ts"
---

# TypeScript conventions

## Named promise handlers

Logic in `.then` / `.catch` goes into named `handleSuccess` / `handleError` functions passed by reference. Forwarding calls and intentionally empty `.catch(() => {})` are fine (mobile lint `skillin/no-inline-promise-handlers` flags the rest).

## `await` outside conditions

Assign the awaited value to a named `const`, then branch. Keep short-circuits as a ternary on the assignment.

```typescript
// ❌
if (email && (await isEmailTaken(email))) { /* ... */ }

// ✅
const isTaken = email ? await isEmailTaken(email) : false;

if (isTaken) { /* ... */ }
```

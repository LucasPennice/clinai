# Fix the cause, not the symptom

A fix changes the rule or the data model that let the bug happen, so every path that shares the cause is fixed at once. We don't ship patches: a clamp, a retry, a margin, a sleep or an extra condition on one call site that makes the symptom stop while the cause stays.

Before writing a fix:

1. Name the cause in one sentence, in terms of the model ("premium is decided by comparing RevenueCat's clock with Postgres' clock"), not the symptom ("the sync sometimes answers hasPremium true").
2. Find every path that reaches that cause, not only the one that failed.
3. Change the model so the cause cannot happen, and say in the plan why a smaller change is not enough.

When the correct fix is bigger than the task (a migration, a contract change, another module), propose it and wait; don't ship the patch meanwhile.

```text
❌ Clamp the expiry the sync writes to least(RevenueCat's time, now()) so both clocks agree on that one path.
✅ Store and read what RevenueCat decided: premium = status is not expired and the period has not ended. No path compares the two clocks to revoke access.
```

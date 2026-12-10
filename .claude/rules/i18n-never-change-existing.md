---
paths:
  - "packages/i18n/src/**"
---

# i18n: never change existing translations

An existing key in `packages/i18n/src/locales/es-AR/<namespace>.ts` keeps its value, and its call sites (`getTranslations('<namespace>')` then `<namespace>.<key>`) keep meaning the same copy. Existing keys are shared across screens; editing one rewrites every screen that reads it.

New wording:

1. Leave the existing key unchanged.
2. Add a **new** camelCase key to the namespace file in `locales/es-AR/` (a new namespace is imported into `locales/es-AR/index.ts`).
3. Point only the new call site at the new key.

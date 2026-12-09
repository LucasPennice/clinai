---
name: i18n
description: Internationalization architecture and usage in packages/i18n. Use whenever UI text, error messages or any user-facing copy is added or changed; use always instead of hardcoding texts in the code.
---

# i18n

All user-facing copy lives in `packages/i18n` (`@clinai/i18n`). Only Argentine Spanish exists (`Language.SpanishArgentina = 'es-AR'`): copy uses voseo ("Ingresá", "Revisá"), like the interface prototype.

## Layout

- `packages/i18n/src/locales/es-AR/<namespace>.ts`: one file per screen or area, an object (`as const`, default export) with **camelCase** keys, nested objects allowed (`auth.welcome.title`).
- `packages/i18n/src/locales/es-AR/index.ts`: imports every namespace into the `esAR` object (`as const`).
- `packages/i18n/src/getTranslations.ts`: `getTranslations('ns1', 'ns2')` returns `{ ns1, ns2 }`. Namespace names are typed from `esAR`.

## Read a translation

Call `getTranslations` at module level, outside the component body:

```ts
import { getTranslations } from '@clinai/i18n';

const { login } = getTranslations('login');
```

Then use `login.someKey` in JSX.

## Placeholders

A value with variables uses `{{name}}` slots, filled in order by `replaceTranslation(translation, values)` from `@clinai/utils`:

```ts
replaceTranslation(agenda.appointmentsCount, [String(count)]);
```

Unfilled slots stay as written.

## Add a translation

1. Add the key to the namespace file in `locales/es-AR/`; a blank line separates keys (Prettier keeps the file layout).
2. New namespace: create `locales/es-AR/<namespace>.ts` (`const <namespace> = { ... } as const; export default <namespace>;`) and add it to the import list and the `esAR` object in `locales/es-AR/index.ts`.
3. Never edit an existing key's value: see the `i18n-never-change-existing` rule.

## Error messages

A new backend error shows copy through three places: the `AppErrorCode` value in `packages/domain/src/errors.ts`, a key in `locales/es-AR/errors.ts`, and its entry in the client's `ERROR_MESSAGES` map (`apps/mobile/clinai/app/data/domain/errors/getErrorMessage.ts`, created with the app) (typed `Record<AppErrorCode, string>`, so a missing entry fails `tsc`).

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `tsc` fails on `ERROR_MESSAGES` in `getErrorMessage.ts` | A new `AppErrorCode` has no entry in the `Record<AppErrorCode, string>` | Add its key to `locales/es-AR/errors.ts` and its entry to `ERROR_MESSAGES` |
| `tsc` rejects `getTranslations('<namespace>')` | The namespace is missing from the `esAR` object, which types the names | Import the namespace and add it to the `esAR` object in `locales/es-AR/index.ts` |
| The UI shows a `{{name}}` slot literally | `replaceTranslation` got fewer values than the copy has slots | Pass one value per slot, in slot order |
| Copy changes on screens the task did not touch | An existing key's value was edited | Restore the old value and add a new key for the new wording (`i18n-never-change-existing` rule) |

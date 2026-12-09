---
name: i18n
description: Internationalization architecture and usage in packages/i18n. Use whenever UI text, error messages or any user-facing copy is added or changed; use always instead of hardcoding texts in the code.
---

# i18n

All user-facing copy lives in `packages/i18n` (`@skillin/i18n`). Only English exists (`Language.English = 'en'`).

## Layout

- `packages/i18n/src/locales/en/<namespace>.ts`: one file per screen or area, an object (`as const`, default export) with **camelCase** keys, nested objects allowed (`auth.welcome.title`).
- `packages/i18n/src/locales/en/index.ts`: imports every namespace into the `en` object (`as const`).
- `packages/i18n/src/getTranslations.ts`: `getTranslations('ns1', 'ns2')` returns `{ ns1, ns2 }`. Namespace names are typed from `en`.

## Read a translation

Call `getTranslations` at module level, outside the component body:

```ts
import { getTranslations } from '@skillin/i18n';

const { specificLesson } = getTranslations('specificLesson');
```

Then use `specificLesson.someKey` in JSX. Reference: `apps/mobile/skillin/app/features/SpecificLesson/SpecificLesson.tsx`.

## Placeholders

A value with variables uses `{{name}}` slots, filled in order by `replaceTranslation(translation, values)` from `@skillin/utils`:

```ts
replaceTranslation(specificLesson.navTitle, [courseTitle, String(lessonNumber)]);
```

Unfilled slots stay as written.

## Add a translation

1. Add the key to the namespace file in `locales/en/`; a blank line separates keys (Prettier keeps the file layout).
2. New namespace: create `locales/en/<namespace>.ts` (`const <namespace> = { ... } as const; export default <namespace>;`) and add it to the import list and the `en` object in `locales/en/index.ts`.
3. Never edit an existing key's value: see the `i18n-never-change-existing` rule.

## Error messages

A new backend error shows copy through three places: the `AppErrorCode` value in `packages/domain/src/errors.ts`, a key in `locales/en/errors.ts`, and its entry in `ERROR_MESSAGES` of `apps/mobile/skillin/app/data/domain/errors/getErrorMessage.ts` (typed `Record<AppErrorCode, string>`, so a missing entry fails `tsc`).

## Known errors

| Symptom | Cause | Fix |
|---|---|---|
| `tsc` fails on `ERROR_MESSAGES` in `getErrorMessage.ts` | A new `AppErrorCode` has no entry in the `Record<AppErrorCode, string>` | Add its key to `locales/en/errors.ts` and its entry to `ERROR_MESSAGES` |
| `tsc` rejects `getTranslations('<namespace>')` | The namespace is missing from the `en` object, which types the names | Import the namespace and add it to the `en` object in `locales/en/index.ts` |
| The UI shows a `{{name}}` slot literally | `replaceTranslation` got fewer values than the copy has slots | Pass one value per slot, in slot order |
| Copy changes on screens the task did not touch | An existing key's value was edited | Restore the old value and add a new key for the new wording (`i18n-never-change-existing` rule) |

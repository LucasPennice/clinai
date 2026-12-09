# No unit tests

This repo adds Jest/Vitest files, `__tests__` folders and `*.spec.ts` / `*.test.ts` only when the user **explicitly** asks for tests in that message. A feature, util or bugfix introduces no unit tests as a side effect.

## Exceptions

- **Mobile flows**: a feature or bugfix that changes a user flow adds or updates its Maestro flow under `apps/mobile/skillin/e2e/Maestro/` (see the `maestro-e2e` skill) and adds the `testID`s it needs to the touched components.
- **Backend**: API tests are Postman requests in `postman/collections/Skillin Tests`.

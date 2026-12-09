---
paths:
  - "apps/mobile/skillin/app/**"
  - "apps/mobile/_shared/**"
---

# Module boundaries

Source of truth: `docs/client-architecture.md` ([Levels](../../docs/client-architecture.md#levels), [App layout](../../docs/client-architecture.md#app-layout), [Communication](../../docs/client-architecture.md#communication), [Navigation](../../docs/client-architecture.md#navigation), [Infra](../../docs/client-architecture.md#infra)). Read it before adding a folder, moving a file or importing across layers.

## Legacy code around you

The folders moved to the target layout, but many internals did not: module-level zustand stores, Redux-backed snackbar and alert, features that import external libraries or theme values directly, components that mix logic into their views. `apps/mobile/skillin/eslint-suppressions.json` lists today's violations.

- New code follows the doc, even when the file next to it does not. Do not copy a legacy pattern because it is nearby.
- Never add an entry to `eslint-suppressions.json` to get new code through lint. Fix the root cause the lint message names.
- Migrate legacy code only when the task asks for it.

## Layers

- App root holds only `root/`, `pages/`, `features/`, `components/`, `data/`, `theme/`, `routes.ts`. No `utils/`, `hooks/`, `helpers/`, `constants/`.
- Order: `root` → `pages` → `features` → `components` → `data` → `_shared` (`infra/internal` → `components` → `infra/external`). Imports only point down. `infra/external` is imported only by `infra/internal`, `data/` and `root/`.
- `apps/mobile/_shared/` knows no business: it never imports `@mobile/...` app code.
- `infra/external/` wraps third-party code, `infra/internal/` is ours. Both hold only named folders, never loose files.
- `data/` holds only `api/`, `domain/`, `device/`, `screen/`, `navigation/`, `store/`, `utils/`. Where a file goes follows from what it imports; take the first that applies: picks a destination screen → `navigation`; follows the current screen's lifecycle → `screen`; imports `data/api`, `data/store`, another domain folder, `@skillin/api` or `@skillin/domain` → `domain`; wraps a device capability → `device`; none of these → `utils`. A pure business rule over its own types still goes in `domain` (see [Where data code goes](../../docs/client-architecture.md#where-data-code-goes)).
- Re-exporting through an intermediate path does not fix a boundary violation.

## Features

- A feature never imports another feature. What it needs from outside comes in as props; the page wires them to the other feature's `Public/` exports.
- From outside, only `features/<X>/Public/**` is importable. `Public/` never imports `_Store`.
- A feature never navigates to another feature's screen: it exposes a callback prop (`onProfilePress`) and the page wires it to the destination's public action.
- Code born in a feature is promoted on its second user: UI to `app/components/`, business hooks and functions to `data/domain/<domain>/`, business-agnostic code to `_shared/`. Never into `features/Shared/` or another feature.

## Global overlays and app wiring

- Overlays and plumbing (`alert`, `snackbar`, `navigationActions`, `networkStatus`, `blurTarget`) are services in `_shared/infra/internal/<name>/`, shaped like a feature (`Public/` + `_` folders). See [Services](../../docs/client-architecture.md#services).
- The mount file is `Public/<Name>Provider.tsx`. Never `Host.tsx`, `*Host` or `*Container`.
- `app/root/` mounts service providers once, around the whole app (`root/providers/AppContent.tsx`), and maps routes to pages (`root/navigation/`).
- Features only trigger overlays through the service hook (`useSnackbar().open`, `useAlert().open`). A feature never renders its own confirmation modal.

## Shared UI

Extract UI used by more than one feature instead of keeping a copy under one of them.

- **`ErrorView`** (`_shared/components/ErrorView/`): generic missing / load-failure screen. Features pass `message` and optional `style`. When the requested entity is missing, render `ErrorView`, never an empty `SafeAreaView` or `null`.
- **`TeacherCard`** (`app/components/TeacherCard/`): teacher identity row with optional `right` slot and `bordered`. It takes the teacher as props.

---
paths:
  - "apps/mobile/skillin/app/**/*.{ts,tsx}"
  - "apps/mobile/_shared/**/*.{ts,tsx}"
  - "packages/**/*.ts"
---

# Types

Client apps: [Types](../../docs/client-architecture.md#types) in `docs/client-architecture.md`.

- Inside a feature, component or service, private types go in `_Types/`, **one type per file** named after it, plain `.ts` with only `type` / `interface`, imported with `import type`.
- Enums are values: they go to `_Constants/`.
- Exceptions: `_Store/types.ts` (state and store types) and `Public/types.ts` (public props, payloads, results).
- Never `.d.ts` for our own types.
- Outside features, components and services (`data/`, `root/`, `packages/`), types stay in the folder's `types.ts`; never `*.types.ts`.
- Props interfaces and view-model types never sit inline in `*.tsx` or in hook / util implementation files.
- Flat `types.ts` inside features and components is legacy: new types go to `_Types/`, not into it.
- Type aliases identical to another type (`export type Foo = Bar`) do not exist; import the original.
- Product names (`LessonConsumptionHeader`) beat jargon (`…Chrome`) unless the term is already established.
- Optional props read `lessonId?: string`, not `lessonId: string | undefined`. Refs are typed `RefObject<T>` (or `RefObject<T | null>`), not `{ current: T }`.

# No barrel `index.ts`

Import concrete files (`@mobile/data/domain/courseProgress/canOpenSection`), never an `index.ts` that re-exports siblings. `Public/` is the contract, not a barrel.

# Feature and component folder layout

Shapes: [Features](../../docs/client-architecture.md#features) and [Components](../../docs/client-architecture.md#components).

```text
features/SkillTree/
  Public/
  _Actions/
  _Store/
  _Hooks/
  _Utils/
  _Constants/
  _Types/
  _Element/
```

- Nothing else at a feature, component or service root (no `types.ts`, `constants.ts`, `store.ts`, `styles.ts`, `Provider.tsx` beside `Public/`).
- A list row (or similar leaf) with its own press handling and styles is its own `_Element/<Name>.tsx`, not an inner function of the parent file.
- Styles: Unistyles `StyleSheet.create` at the bottom of the same `.tsx` (see `react`). No `styles.ts`.
- Constants: `SNAKE_CASE` exports in the owner's `_Constants/`.

# Placement by ownership

Born in its single owner, promoted on second use:

| Owner | Utils | Hooks | Constants |
|---|---|---|---|
| One component or feature | `_Utils/` | `_Hooks/` | `_Constants/` |
| Several features, business | `data/domain/<domain>/` | `data/domain/<domain>/` | `data/domain/<domain>/constants.ts` |
| Business-agnostic | lowest `_shared` level that fits its imports: `apps/mobile/_shared/`, `apps/_shared/`, `packages/` | same | same |

- No app-level `utils/`, `hooks/`, `helpers/`, `constants/`. Never add to `features/Shared/`.
- Route names and params: `app/routes.ts`. Theme values: `app/theme/` (color, shadow and spacing values are read through the theme, never imported outside `root/`).
- Pure helpers a hook uses go to `_Utils/` or `data/domain/`, not inside the hook file. Hook placement details: `hooks` skill.

# Naming inside a feature or component folder

The folder name already scopes the domain, so files, components and types inside it drop it.

- `features/SpecificCourse/_Element/InfoBlock.tsx` / `Thumbnail.tsx` / `StatsRow.tsx`, not `CourseInfoBlock` / `CourseThumbnail` / `CourseStatsRow`.
- `CheckpointOverlay/MultipleChoice/MultipleChoice.tsx`, not `CheckpointMultipleChoice.tsx`.

The root component keeps the domain name (`Public/SpecificCourse.tsx`). Long, fully-qualified names are for cross-folder or shared APIs where the import path alone is not enough context.

# Inside a feature: data vs props

Data a feature reads from `data/` (query hooks, Redux selectors, `data/domain` hooks) is read by the element that needs it, not drilled through props.

- The root component reads what **its own** gates and effects need.
- Child elements read the same data themselves.
- Props carry values truly local to the parent (composition slots, one-off UI config) or what crosses a feature boundary (callbacks and slots the page wires).

Not:

```tsx
<InfoBlock title={course.title} categoryTitle={categoryTitle} />
```

But:

```tsx
<InfoBlock />
```

# Type → renderer routers

A surface that branches on a domain enum uses a **router component** owning a `Record<Enum, ComponentType>` map; type-specific UI sits under `_Element/`. The router carries the product name (`CheckpointOverlay`), not a generic `Overlay.tsx`.

# Redux selectors vs pure utils

Pure domain rules stay utils (`canOpenSection(params)`). When every call site re-assembles the same Redux inputs to call that util, add a **selector** that reads state and calls it.

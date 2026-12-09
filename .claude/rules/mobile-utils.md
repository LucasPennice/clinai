---
paths:
  - "apps/mobile/skillin/app/**/_Utils/**"
  - "apps/mobile/_shared/**/_Utils/**"
  - "apps/mobile/skillin/app/data/domain/**"
  - "apps/mobile/_shared/theme/**"
  - "packages/utils/**"
---

# Utils: one export per file

Placement (owner's `_Utils/`, `data/domain/<domain>/`, or a `_shared` level): `typescript-types-files`, "Placement by ownership".

New util files export **one** function, named after the file (`getLatestResponseForCheckpoint.ts` in `apps/mobile/skillin/app/data/domain/checkpoints/`, `tryCatch.ts` in `packages/utils/src/`).

- A helper the main util needs gets its own file and is imported by it, even when only that util uses it.
- Types: in a feature, component or service, `_Types/` one per file; in `data/domain/<domain>/` and `packages/`, the folder's `types.ts` (`apps/mobile/skillin/app/data/domain/courseProgress/types.ts`). See `typescript-types-files`.
- Name by what the util does, covering both sides of a dual write (`syncDraftAndInput`), not a layer word (`syncComposer`).
- Pure logic a hook needs lives in a util file; the hook only orchestrates React and state.
- Export from `packages/utils` through `src/index.ts`.

Not:

```text
data/domain/courseProgress/canOpenSection.ts
  isLessonCompleted, getFirstIncompleteLessonIndex, canOpenSection
```

But, one file each; `canOpenSection.ts` imports the other two:

```text
data/domain/courseProgress/isLessonCompleted.ts
data/domain/courseProgress/getFirstIncompleteLessonIndex.ts
data/domain/courseProgress/canOpenSection.ts
```

Existing multi-export files (`canOpenSection.ts`) are legacy: split them when you touch them.

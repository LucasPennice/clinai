# Navigation Actions — Examples

Target shapes from `docs/client-architecture.md`. `features/SkillTree/` follows them, except that its store is still module-level until the stores migrate to `_Store/`.

## Public action hook (receiving feature)

`features/SkillTree/Public/usePlayLessonCompleted.ts`:

```tsx
export default function usePlayLessonCompleted() {
  const runAction = useRunAction();

  return useCallback(
    (payload: LessonCompletedPayload) => runAction(lessonCompleted, payload),
    [runAction]
  );
}
```

## Wiring (page)

The caller feature declares a prop; the page passes the public hook's function:

```tsx
function LessonCompletionPage() {
  const playLessonCompleted = usePlayLessonCompleted();

  return <LessonCompletionFeature onLessonCompleted={playLessonCompleted} />;
}
```

Flow:
1. Queued; starts when no other action is active.
2. Waits for the navigator.
3. `requiresClearScreen` → closes alert and snackbar.
4. `prepare` → navigates to the home route.
5. Waits until the action is registered **and** `SKILL_TREE_READY_KEY` is ready.
6. `run({ payload, context })` refetches the lessons, animates the tree, resolves `CONFIRMED`.

## Define an action

`features/SkillTree/_Actions/lessonCompleted.ts`:

```typescript
export const lessonCompletedAction = defineAction<
  LessonCompletedPayload,
  ConfirmedResult<LessonCompletedResult> | AbortedResult,
  SkillTreeActionContext
>({
  type: LESSON_COMPLETED_ACTION_TYPE,
  beforeRun: {
    requiresClearScreen: true,
    getReadyKey: () => SKILL_TREE_READY_KEY,
    prepare: () => navigateWithRef(getHomeRoute(store.getState()))
  },
  run: async ({ payload, context }) => {
    const { tree, refreshLessons, dispatch } = context;

    dispatch(skillTreeReducers.setActionRunning(true));

    try {
      await refreshLessons();
      await tree.play();

      return { status: ActionStatus.CONFIRMED, lessonId: payload.lessonId };
    } finally {
      dispatch(skillTreeReducers.setActionRunning(false));
    }
  }
});
```

`dispatch` / `getState` come from the mounted feature store through the registration context, never from a module-level store. Lessons are server data: `refreshLessons` refetches them into the TanStack cache through a `data/` hook; the store keeps only UI state.

## Registration (feature root)

`features/SkillTree/_Actions/useRegisterSkillTreeActions.ts`, called by the feature's root component (target shape once the store is scoped):

```tsx
export default function useRegisterSkillTreeActions(params: UseSkillTreeActionsParams) {
  const { tree, refreshLessons, isReady } = params;

  const dispatch = useSkillTreeDispatch();

  const context: SkillTreeActionContext = { tree, refreshLessons, dispatch };

  useRegisterActions(SKILL_TREE_ACTIONS, context);

  useScreenReady(SKILL_TREE_READY_KEY, isReady);
}
```

`useRegisterActions` keeps `context` in a ref, so `run` always reads the latest context. Unmounting the feature aborts an active action of its types (`AbortReason.UNMOUNTED`).

## Readiness keys

`getScreenReadyKey(scope)` → `ready:<scope>`. Features keep their own constant in `_Actions/constants.ts` (`SKILL_TREE_READY_KEY`). `getReadyKey` and `useScreenReady` must use the same key.

## Sequence

```
Page wires usePlayX() → caller prop
  │ runAction(definition, payload) → Promise
  ▼
service store queue → Provider → executeAction
  │ navigator ready? → clearScreen → prepare
  │ registered && ready(key)?
  ▼
definition.run({ payload, context + signal })
  ▼
resolve(result) → next queued
```

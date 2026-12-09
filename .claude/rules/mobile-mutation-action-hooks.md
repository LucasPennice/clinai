---
paths:
  - "apps/mobile/skillin/app/**/*.{ts,tsx}"
---

# API mutations with side effects live in an action hook

When an API call carries anything beside the call itself (cache update, client-state `dispatch`, snackbar, alert, a callback to the page, rollback), all of it goes in an **action hook**. The view calls the action with what the user chose.

| Layer | Owns |
|---|---|
| API hook (`data/api/<domain>/`) | Transport only, one per endpoint, built on `data/api/useMutation.ts`. Cache updates (`setQueryData`, invalidation) live here or in `data/domain/`, since TanStack is imported only in `data/` |
| Action hook | Wraps the API hook: client-state `dispatch`, snackbar, alert, callbacks. Returns the action (`exec`, `toggle`, `save`) |
| View | `onPress={exec}` |

- Navigation to another feature's screen is a callback the action hook receives (`onSent`), wired by the page to the destination's public action. The hook never imports `routes.ts` or `useNavigation`.
- Server data is never dispatched into Redux or a feature store (`api-layer`).

```ts
import type { SubmitFeedbackPromptRequest } from '@skillin/api';
import useSubmitFeedbackPrompt from '@mobile/data/api/feedback/useSubmitFeedbackPrompt';
import type { UseSendFeedbackParams } from '@mobile/features/LessonCompletion/_Types/UseSendFeedbackParams';

export default function useSendFeedback(params: UseSendFeedbackParams) {
  const { onSent } = params;

  const submitFeedbackPrompt = useSubmitFeedbackPrompt();

  const handleError = () => {};

  const exec = (request: SubmitFeedbackPromptRequest) => {
    submitFeedbackPrompt.exec(request).then(onSent).catch(handleError);
  };

  return { exec, isPending };
}
```

## Where the action hook lives

- One owner → the owner's `_Hooks/` (`features/<Feature>/_Hooks/`).
- Several features → `data/domain/<domain>/`.
- Action hooks do not subscribe to state: read the store inside the action (see `action-hooks-no-state`).
- Legacy action hooks that dispatch responses into Redux or navigate directly (`data/domain/courses/useEnrollInSelectedCourse.ts`, `features/SpecificCourse/_Hooks/useSpecificCourseHeaderActions.ts`) are not templates.

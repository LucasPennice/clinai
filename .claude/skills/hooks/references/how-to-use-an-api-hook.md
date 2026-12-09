# How to use an API hook

Call `exec` and handle the result through **named** `.then` / `.catch` functions passed by reference (`skillin/no-inline-promise-handlers`). Always `.catch`, even with an empty handler: a rejected `exec` is otherwise unhandled. When only success matters, `run(variables, { onSuccess: handleSuccess })` needs no `.catch`.

```tsx
const { exec: submitResponse, isPending } = useSubmitCheckpointResponse();

const handleSuccess = () => {
  onSubmitted(checkpointId);
};

const handleError = () => {};

const exec = (request: SubmitCheckpointResponseRequest) => {
  submitResponse(request).then(handleSuccess).catch(handleError);
};
```

Never copy the response into Redux or a feature store: server data stays in the TanStack cache. Legacy hooks that do (`features/StudentHome/_Hooks/useRefreshEnrolledCourses.ts` dispatching `setEnrollments`) are not templates.

## Global error handling

`useMutation` shows an error snackbar for every failure. A hook that accepts `MutationSettings` turns it off with `useSomeApiHook({ disableGlobalError: true })`; the `.catch` handler is then the only error handling. Error codes and messages: `api` skill, [error handling](../../api/references/error-handling.md).

## Side effects

An API call followed by a snackbar, alert, client-state dispatch or a callback to the page belongs in an action hook, not in the view: `mobile-mutation-action-hooks` rule.

import { useMutation as useTanstackMutation } from '@tanstack/react-query';

export function useMutation<TData, TVariables>(options: {
  mutationFn: (variables: TVariables) => Promise<TData>;
  onSuccess?: (data: TData) => void;
}) {
  const { mutate, mutateAsync, data, isPending, isError, isSuccess, error, reset } =
    useTanstackMutation({ ...options, retry: false });

  return {
    run: mutate,
    exec: mutateAsync,
    reset,
    data,
    isPending,
    isError,
    isSuccess,
    error
  };
}

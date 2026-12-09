export const tryCatch = async <T, E = Error>(
  promise: Promise<T>
): Promise<[T, undefined] | [undefined, E]> => {
  try {
    return [await promise, undefined];
  } catch (error) {
    return [undefined, error as E];
  }
};

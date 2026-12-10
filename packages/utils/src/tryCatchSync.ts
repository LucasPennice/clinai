export const tryCatchSync = <T, E = Error>(fn: () => T): [T, undefined] | [undefined, E] => {
  try {
    return [fn(), undefined];
  } catch (error) {
    return [undefined, error as E];
  }
};

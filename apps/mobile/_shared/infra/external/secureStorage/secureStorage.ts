import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store';
import { tryCatch } from '@clinai/utils';

const read = async (key: string) => {
  const [value, error] = await tryCatch(getItemAsync(key));

  return { value: value ?? undefined, error };
};

const write = async (key: string, value: string | undefined) => {
  const [, error] = await tryCatch(
    value === undefined ? deleteItemAsync(key) : setItemAsync(key, value)
  );

  return { error };
};

export const secureStorage = { read, write };

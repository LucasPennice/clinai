import * as ImagePicker from 'expo-image-picker';
import { imagePickerOptions } from './imagePickerOptions';
import { toPickFileResult } from './toPickFileResult';
import type { PickFileResult } from './types';

export const choosePhoto = async (): Promise<PickFileResult> =>
  toPickFileResult(await ImagePicker.launchImageLibraryAsync(imagePickerOptions));

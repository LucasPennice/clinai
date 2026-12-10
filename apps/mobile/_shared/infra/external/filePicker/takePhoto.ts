import * as ImagePicker from 'expo-image-picker';
import { imagePickerOptions } from './imagePickerOptions';
import { toPickFileResult } from './toPickFileResult';
import type { PickFileResult } from './types';

export const takePhoto = async (): Promise<PickFileResult> => {
  const permission = await ImagePicker.requestCameraPermissionsAsync();

  if (!permission.granted) return { file: null, isPermissionDenied: true };

  return toPickFileResult(await ImagePicker.launchCameraAsync(imagePickerOptions));
};

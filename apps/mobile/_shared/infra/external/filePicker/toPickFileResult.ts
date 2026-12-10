import type * as ImagePicker from 'expo-image-picker';
import type { PickFileResult } from './types';

const DEFAULT_IMAGE_NAME = 'image.jpg';

export const toPickFileResult = (result: ImagePicker.ImagePickerResult): PickFileResult => {
  const asset = result.canceled ? null : result.assets[0];

  if (!asset) return { file: null, isPermissionDenied: false };

  return {
    isPermissionDenied: false,
    file: {
      uri: asset.uri,
      name: asset.fileName ?? DEFAULT_IMAGE_NAME,
      mimeType: asset.mimeType ?? null,
      sizeBytes: asset.fileSize ?? null,
      webFile: asset.file
    }
  };
};

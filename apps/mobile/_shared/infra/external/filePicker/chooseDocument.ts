import * as DocumentPicker from 'expo-document-picker';
import { Platform } from 'react-native';
import type { PickFileResult } from './types';

export const chooseDocument = async (mimeTypes: string[]): Promise<PickFileResult> => {
  const result = await DocumentPicker.getDocumentAsync({
    type: mimeTypes,
    copyToCacheDirectory: true,
    multiple: false
  });
  const asset = result.canceled ? null : result.assets[0];

  if (!asset) return { file: null, isPermissionDenied: false };

  return {
    isPermissionDenied: false,
    file: {
      uri: asset.uri,
      name: asset.name,
      mimeType: asset.mimeType ?? null,
      sizeBytes: asset.size ?? null,
      webFile: Platform.OS === 'web' ? asset.file : undefined
    }
  };
};

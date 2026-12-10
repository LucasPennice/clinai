import * as ImagePicker from 'expo-image-picker';

const JPEG_QUALITY = 0.9;

export const imagePickerOptions: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: JPEG_QUALITY,
  preferredAssetRepresentationMode:
    ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible
};

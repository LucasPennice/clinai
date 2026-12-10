import { chooseDocument } from '@clinai/mobile-shared/infra/external/filePicker/chooseDocument';
import { choosePhoto } from '@clinai/mobile-shared/infra/external/filePicker/choosePhoto';
import { takePhoto } from '@clinai/mobile-shared/infra/external/filePicker/takePhoto';
import type { PickFileResult } from '@clinai/mobile-shared/infra/external/filePicker/types';
import { FileSource } from './FileSource';

export const pickFile = (
  source: FileSource,
  documentMimeTypes: string[]
): Promise<PickFileResult> => {
  if (source === FileSource.Camera) return takePhoto();

  if (source === FileSource.Library) return choosePhoto();

  return chooseDocument(documentMimeTypes);
};

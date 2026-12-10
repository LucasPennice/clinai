import type { UploadProgressEvent } from '@clinai/api';

const FULL = 100;

export const toUploadPercent = ({ loaded, total }: UploadProgressEvent) =>
  total ? Math.min(FULL, Math.round((loaded / total) * FULL)) : 0;

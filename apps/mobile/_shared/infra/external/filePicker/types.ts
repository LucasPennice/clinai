export interface PickedFile {
  uri: string;
  name: string;
  mimeType: string | null;
  sizeBytes: number | null;
  webFile?: Blob;
}

export interface PickFileResult {
  file: PickedFile | null;
  isPermissionDenied: boolean;
}

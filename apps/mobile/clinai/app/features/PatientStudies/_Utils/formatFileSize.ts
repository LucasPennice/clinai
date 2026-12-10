const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * 1024;

const decimal = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });

export const formatFileSize = (sizeBytes: number) =>
  sizeBytes >= BYTES_PER_MB
    ? `${decimal.format(sizeBytes / BYTES_PER_MB)} MB`
    : `${decimal.format(Math.max(1, sizeBytes / BYTES_PER_KB))} KB`;

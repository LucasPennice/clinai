interface DownloadLink {
  href: string;

  download: string;

  click: () => void;
}

interface BrowserDocument {
  createElement: (tagName: 'a') => DownloadLink;
}

const hasDocument = (scope: object): scope is { document: BrowserDocument } => 'document' in scope;

export const saveFile = (content: Blob, fileName: string) => {
  const scope: object = globalThis;

  if (!hasDocument(scope)) return;

  const url = URL.createObjectURL(content);
  const link = scope.document.createElement('a');

  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};

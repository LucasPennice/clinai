import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { saveFile } from '@mobile/data/device/saveFile';
import type { ExportIndicatorsVariables } from './types';

const exportIndicators = async ({ query, fileName }: ExportIndicatorsVariables) => {
  const content = await apiClient.services.indicators.exportCsv(query);
  saveFile(content, fileName);
};

export function useExportIndicators() {
  return useMutation({ mutationFn: exportIndicators });
}

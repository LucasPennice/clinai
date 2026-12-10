import type { IndicatorsQueryInput } from '@clinai/api';
import type { IndicatorsDto } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { useExportIndicators } from '@mobile/data/api/indicators/useExportIndicators';

const { indicators } = getTranslations('indicators');

export function useIndicatorsExport(query: IndicatorsQueryInput, data: IndicatorsDto | undefined) {
  const { run, isPending, isError } = useExportIndicators();

  const exportCsv = () => {
    if (!data) return;

    run({
      query,
      fileName: replaceTranslation(indicators.fileName, [data.period.from, data.period.to])
    });
  };

  return { exportCsv, isExporting: isPending, hasExportFailed: isError };
}

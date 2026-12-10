import type { IndicatorCasesDto, IndicatorKind, IndicatorsDto } from '@clinai/domain';
import { endpoints } from '@clinai/config';

import type { HttpService } from '../http/types.ts';
import type { IndicatorsQueryInput } from '../schemas/indicators.schemas.ts';

export const createIndicatorsRepository = (http: HttpService) => ({
  get: (query: IndicatorsQueryInput) =>
    http.get<IndicatorsDto>(endpoints.dashboard.indicators, { params: query }),
  listCases: (indicator: IndicatorKind, query: IndicatorsQueryInput) =>
    http.get<IndicatorCasesDto>(endpoints.dashboard.indicatorCases(indicator), { params: query }),
  exportCsv: (query: IndicatorsQueryInput) =>
    http.get<Blob>(endpoints.dashboard.export, { params: query, responseType: 'blob' })
});

export type IndicatorsRepository = ReturnType<typeof createIndicatorsRepository>;

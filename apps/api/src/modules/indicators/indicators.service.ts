import type { IndicatorsQuery } from '@clinai/api';
import type {
  IndicatorCaseDto,
  IndicatorCasesDto,
  IndicatorKind,
  IndicatorsDto
} from '@clinai/domain';
import { now } from '@backend/infra/clock.ts';
import { toClinicDate } from '@backend/utils/clinicTime/toClinicDate.ts';
import { computeIndicators } from './helpers/computeIndicators.ts';
import { listIndicatorCases } from './helpers/listIndicatorCases.ts';
import { resolveIndicatorWindow } from './helpers/resolveIndicatorWindow.ts';
import { toIndicatorsCsv } from './helpers/toIndicatorsCsv.ts';
import { indicatorsRepository } from './indicators.repository.ts';
import type { IndicatorData, IndicatorScope, IndicatorView, IndicatorWindow } from './types.ts';

const loadData = async (query: IndicatorsQuery, scope: IndicatorScope) => {
  const at = now();
  const window = resolveIndicatorWindow(query, toClinicDate(at));
  const data: IndicatorData = {
    appointments: await indicatorsRepository.listAppointments(scope, window),
    evaluations: await indicatorsRepository.listEvaluations(scope, window)
  };

  return { at, window, data };
};

const toNamedOption = (row: { id: string; firstName: string; lastName: string }) => ({
  id: row.id,
  name: `${row.firstName} ${row.lastName}`
});

const loadFilterOptions = async () => ({
  doctors: (await indicatorsRepository.listDoctors()).map(toNamedOption),
  specialties: await indicatorsRepository.listSpecialties()
});

const toIndicatorsDto = async (
  loaded: { at: Date; window: IndicatorWindow; data: IndicatorData },
  withFilterOptions: boolean
): Promise<IndicatorsDto> => ({
  period: { from: loaded.window.from, to: loaded.window.to },
  isSampleData: await indicatorsRepository.hasSampleData(),
  filterOptions: withFilterOptions ? await loadFilterOptions() : null,
  ...computeIndicators(loaded.data, loaded.at)
});

const getIndicators = async (query: IndicatorsQuery, view: IndicatorView) =>
  toIndicatorsDto(await loadData(query, view.scope), view.withFilterOptions);

const listCases = async (
  kind: IndicatorKind,
  query: IndicatorsQuery,
  view: IndicatorView
): Promise<IndicatorCasesDto> => {
  const { at, data } = await loadData(query, view.scope);

  return {
    indicator: kind,
    cases: listIndicatorCases(kind, data, { at, includePatient: view.includePatient })
  };
};

const exportCsv = async (query: IndicatorsQuery, view: IndicatorView, kinds: IndicatorKind[]) => {
  const loaded = await loadData(query, view.scope);
  const indicators = await toIndicatorsDto(loaded, false);
  const casesByKind = kinds.map((kind): [IndicatorKind, IndicatorCaseDto[]] => [
    kind,
    listIndicatorCases(kind, loaded.data, { at: loaded.at, includePatient: view.includePatient })
  ]);

  return {
    fileName: `indicadores-${indicators.period.from}-${indicators.period.to}.csv`,
    content: toIndicatorsCsv(indicators, casesByKind, view.includePatient)
  };
};

export const indicatorsService = { getIndicators, listCases, exportCsv };

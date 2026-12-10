import { BaseError, type IndicatorsQuery } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AppErrorCode,
  type IndicatorCasesDto,
  IndicatorKind,
  type IndicatorsDto,
  UserRole
} from '@clinai/domain';
import { tryCatchSync } from '@clinai/utils';
import type { Actor } from '@backend/infra/identity/types.ts';
import { type AuditAction, auditService } from '@backend/modules/audit/index.ts';
import {
  type IndicatorView,
  indicatorsChecker,
  indicatorsService
} from '@backend/modules/indicators/index.ts';

const recordAudit = (actor: Actor, action: AuditAction, details: Record<string, unknown>) =>
  auditService.record({
    userId: actor.user.id,
    entityType: 'indicators',
    entityId: null,
    action,
    details,
    ...actor.origin
  });

const resolveView = (actor: Actor, query: IndicatorsQuery): IndicatorView => {
  if (actor.user.role === UserRole.Admin) {
    return {
      scope: { doctorId: query.doctorId ?? null, specialtyId: query.specialtyId ?? null },
      includePatient: false,
      withFilterOptions: true
    };
  }

  if (actor.user.role !== UserRole.Doctor || !actor.doctorId) {
    throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);
  }

  indicatorsChecker.checkNoFiltersOrThrow(query);

  return {
    scope: { doctorId: actor.doctorId, specialtyId: null },
    includePatient: true,
    withFilterOptions: false
  };
};

const resolveViewOrAudit = async (actor: Actor, query: IndicatorsQuery) => {
  const [view, denied] = tryCatchSync(() => resolveView(actor, query));

  if (denied) {
    await recordAudit(actor, 'indicators_denied', { ...query });
    throw denied;
  }

  return view;
};

export const getIndicators = async (
  actor: Actor,
  query: IndicatorsQuery
): Promise<IndicatorsDto> => {
  const view = await resolveViewOrAudit(actor, query);
  const indicators = await indicatorsService.getIndicators(query, view);

  await recordAudit(actor, 'indicators_read', { ...query });

  return indicators;
};

export const listIndicatorCases = async (
  actor: Actor,
  indicator: IndicatorKind,
  query: IndicatorsQuery
): Promise<IndicatorCasesDto> => {
  const view = await resolveViewOrAudit(actor, query);
  const cases = await indicatorsService.listCases(indicator, query, view);

  await recordAudit(actor, 'indicator_cases_read', { ...query, indicator });

  return cases;
};

export const exportIndicators = async (actor: Actor, query: IndicatorsQuery) => {
  const view = await resolveViewOrAudit(actor, query);
  const file = await indicatorsService.exportCsv(query, view, Object.values(IndicatorKind));

  await recordAudit(actor, 'indicators_exported', { ...query });

  return file;
};

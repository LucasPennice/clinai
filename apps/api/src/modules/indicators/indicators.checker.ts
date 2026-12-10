import { BaseError, type IndicatorsQuery } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';

const checkNoFiltersOrThrow = (query: IndicatorsQuery) => {
  if (query.doctorId !== undefined || query.specialtyId !== undefined) {
    throw new BaseError(HttpStatus.Forbidden, AppErrorCode.INDICATOR_FILTER_NOT_ALLOWED);
  }
};

export const indicatorsChecker = { checkNoFiltersOrThrow };

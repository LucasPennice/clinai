import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, type Icd10Code } from '@clinai/domain';

const checkFoundOrThrow = (found: Icd10Code | null): Icd10Code => {
  if (!found)
    throw new BaseError(HttpStatus.UnprocessableEntity, AppErrorCode.ICD10_CODE_NOT_FOUND);

  return found;
};

export const icd10Checker = { checkFoundOrThrow };

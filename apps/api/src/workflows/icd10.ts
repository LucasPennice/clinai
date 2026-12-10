import { BaseError, type Icd10SearchQuery } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, UserRole } from '@clinai/domain';
import type { Actor } from '@backend/infra/identity/types.ts';
import { icd10Service } from '@backend/modules/icd10/index.ts';

export const searchIcd10Codes = (actor: Actor, query: Icd10SearchQuery) => {
  if (actor.user.role !== UserRole.Doctor) {
    throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);
  }

  return icd10Service.search(query.query, query.limit);
};

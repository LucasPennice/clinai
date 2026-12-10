import type { Icd10Code } from '@clinai/domain';
import { endpoints } from '@clinai/config';

import type { HttpService } from '../http/types.ts';
import type { Icd10SearchQueryInput } from '../schemas/icd10.schemas.ts';

export const createIcd10Repository = (http: HttpService) => ({
  search: (query: Icd10SearchQueryInput) =>
    http.get<Icd10Code[]>(endpoints.icd10Codes.base, { params: query })
});

export type Icd10Repository = ReturnType<typeof createIcd10Repository>;

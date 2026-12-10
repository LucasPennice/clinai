import { foldSearchText } from '@backend/utils/icd10/foldSearchText.ts';
import { icd10Repository } from './icd10.repository.ts';

const search = (query: string, limit: number) =>
  icd10Repository.search({
    codePrefix: query.trim().toUpperCase(),
    foldedText: foldSearchText(query),
    limit
  });

export const icd10Service = { search, findByCode: icd10Repository.findByCode };

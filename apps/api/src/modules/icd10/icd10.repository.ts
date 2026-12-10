import type { Icd10Code } from '@clinai/domain';
import { asc, desc, eq, ilike, like, or, sql } from 'drizzle-orm';
import { db } from '@backend/infra/db.ts';
import { icd10Codes } from '@backend/schema/index.ts';
import { escapeLikePattern } from './helpers/escapeLikePattern.ts';
import type { Icd10Search } from './types.ts';

const search = async ({ codePrefix, foldedText, limit }: Icd10Search): Promise<Icd10Code[]> => {
  const matchesCode = ilike(icd10Codes.code, `${escapeLikePattern(codePrefix)}%`);

  return db
    .select({ code: icd10Codes.code, description: icd10Codes.description })
    .from(icd10Codes)
    .where(or(matchesCode, like(icd10Codes.searchText, `%${escapeLikePattern(foldedText)}%`)))
    .orderBy(desc(sql`${matchesCode}`), asc(icd10Codes.code))
    .limit(limit);
};

const findByCode = async (code: Icd10Code['code']): Promise<Icd10Code | null> => {
  const [row] = await db
    .select({ code: icd10Codes.code, description: icd10Codes.description })
    .from(icd10Codes)
    .where(eq(icd10Codes.code, code));

  return row ?? null;
};

export const icd10Repository = { search, findByCode };

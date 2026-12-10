import { and, countDistinct, desc, eq, sql } from 'drizzle-orm';
import {
  type DoctorSummaryContent,
  type PlainLanguageSummaryContent,
  type PreConsultation,
  PreConsultationSummaryStatus
} from '@clinai/domain';
import { db, type Transaction } from '@backend/infra/db.ts';
import {
  preConsultationSummaries,
  preConsultationSummaryVersions,
  summaryCorrections
} from '@backend/schema/index.ts';
import type { StoredSummary, SummaryCorrectionRow, SummaryVersionForPatient } from './types.ts';

const insertGenerating = async (
  preConsultationId: PreConsultation['id'],
  transaction: Transaction
) => {
  await transaction
    .insert(preConsultationSummaries)
    .values({ preConsultationId, status: PreConsultationSummaryStatus.Generating })
    .onConflictDoNothing({ target: preConsultationSummaries.preConsultationId });
};

const findByPreConsultation = async (
  preConsultationId: PreConsultation['id']
): Promise<StoredSummary | null> => {
  const [row] = await db
    .select({
      id: preConsultationSummaries.id,
      preConsultationId: preConsultationSummaries.preConsultationId,
      status: preConsultationSummaries.status,
      confirmedByPatientAt: preConsultationSummaries.confirmedByPatientAt
    })
    .from(preConsultationSummaries)
    .where(eq(preConsultationSummaries.preConsultationId, preConsultationId));

  return row ?? null;
};

const insertVersion = async (
  version: {
    summaryId: StoredSummary['id'];
    number: number;
    doctorContent: DoctorSummaryContent;
    plainLanguageContent: PlainLanguageSummaryContent;
    includesHceHistory: boolean;
  },
  transaction: Transaction
) => {
  await transaction.insert(preConsultationSummaryVersions).values(version);
};

const moveStatus = async (
  summaryId: StoredSummary['id'],
  from: PreConsultationSummaryStatus,
  to: PreConsultationSummaryStatus,
  transaction: Transaction
) => {
  const updated = await transaction
    .update(preConsultationSummaries)
    .set({ status: to, updatedAt: sql`now()` })
    .where(
      and(eq(preConsultationSummaries.id, summaryId), eq(preConsultationSummaries.status, from))
    )
    .returning({ id: preConsultationSummaries.id });

  return updated.length > 0;
};

const findLatestVersion = async (
  summaryId: StoredSummary['id']
): Promise<SummaryVersionForPatient | null> => {
  const [row] = await db
    .select({
      number: preConsultationSummaryVersions.number,
      plainLanguageContent: preConsultationSummaryVersions.plainLanguageContent
    })
    .from(preConsultationSummaryVersions)
    .where(eq(preConsultationSummaryVersions.summaryId, summaryId))
    .orderBy(desc(preConsultationSummaryVersions.number))
    .limit(1);

  return row ?? null;
};

const listCorrections = (summaryId: StoredSummary['id']): Promise<SummaryCorrectionRow[]> =>
  db
    .select({
      id: summaryCorrections.id,
      section: summaryCorrections.section,
      text: summaryCorrections.text,
      incorporatedInVersion: summaryCorrections.incorporatedInVersion
    })
    .from(summaryCorrections)
    .where(eq(summaryCorrections.summaryId, summaryId))
    .orderBy(summaryCorrections.createdAt);

const countCorrectionBatches = async (summaryId: StoredSummary['id']) => {
  const [row] = await db
    .select({ total: countDistinct(summaryCorrections.batchRequestId) })
    .from(summaryCorrections)
    .where(eq(summaryCorrections.summaryId, summaryId));

  return row?.total ?? 0;
};

export const summaryRepository = {
  findLatestVersion,
  listCorrections,
  countCorrectionBatches,
  insertGenerating,
  findByPreConsultation,
  insertVersion,
  moveStatus
};

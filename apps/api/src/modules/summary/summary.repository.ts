import { and, countDistinct, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import {
  type DoctorSummaryContent,
  type PlainLanguageSummaryContent,
  type PreConsultation,
  PreConsultationSummaryStatus
} from '@clinai/domain';
import { type Database, db, type Transaction } from '@backend/infra/db.ts';
import {
  preConsultationSummaries,
  preConsultationSummaryVersions,
  summaryCorrections
} from '@backend/schema/index.ts';
import type {
  NewSummaryCorrection,
  StoredSummary,
  StoredSummaryVersion,
  SummaryCorrectionRow,
  SummaryVersionForPatient
} from './types.ts';

type Executor = Database | Transaction;

const summaryColumns = {
  id: preConsultationSummaries.id,
  preConsultationId: preConsultationSummaries.preConsultationId,
  status: preConsultationSummaries.status,
  confirmedByPatientAt: preConsultationSummaries.confirmedByPatientAt,
  confirmRequestId: preConsultationSummaries.confirmRequestId
};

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
    .select(summaryColumns)
    .from(preConsultationSummaries)
    .where(eq(preConsultationSummaries.preConsultationId, preConsultationId));

  return row ?? null;
};

const lockByPreConsultation = async (
  preConsultationId: PreConsultation['id'],
  transaction: Transaction
): Promise<StoredSummary | null> => {
  const [row] = await transaction
    .select(summaryColumns)
    .from(preConsultationSummaries)
    .where(eq(preConsultationSummaries.preConsultationId, preConsultationId))
    .for('update');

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

const countCorrectionBatches = async (summaryId: StoredSummary['id'], executor: Executor = db) => {
  const [row] = await executor
    .select({ total: countDistinct(summaryCorrections.batchRequestId) })
    .from(summaryCorrections)
    .where(eq(summaryCorrections.summaryId, summaryId));

  return row?.total ?? 0;
};

const findLatestStoredVersion = async (
  summaryId: StoredSummary['id']
): Promise<StoredSummaryVersion | null> => {
  const [row] = await db
    .select({
      number: preConsultationSummaryVersions.number,
      doctorContent: preConsultationSummaryVersions.doctorContent,
      plainLanguageContent: preConsultationSummaryVersions.plainLanguageContent,
      includesHceHistory: preConsultationSummaryVersions.includesHceHistory
    })
    .from(preConsultationSummaryVersions)
    .where(eq(preConsultationSummaryVersions.summaryId, summaryId))
    .orderBy(desc(preConsultationSummaryVersions.number))
    .limit(1);

  return row ?? null;
};

const hasBatch = async (
  summaryId: StoredSummary['id'],
  batchRequestId: string,
  transaction: Transaction
) => {
  const [row] = await transaction
    .select({ id: summaryCorrections.id })
    .from(summaryCorrections)
    .where(
      and(
        eq(summaryCorrections.summaryId, summaryId),
        eq(summaryCorrections.batchRequestId, batchRequestId)
      )
    )
    .limit(1);

  return row !== undefined;
};

const insertCorrections = async (corrections: NewSummaryCorrection[], transaction: Transaction) => {
  await transaction.insert(summaryCorrections).values(corrections);
};

const listPendingCorrections = (summaryId: StoredSummary['id']): Promise<SummaryCorrectionRow[]> =>
  db
    .select({
      id: summaryCorrections.id,
      section: summaryCorrections.section,
      text: summaryCorrections.text,
      incorporatedInVersion: summaryCorrections.incorporatedInVersion
    })
    .from(summaryCorrections)
    .where(
      and(
        eq(summaryCorrections.summaryId, summaryId),
        isNull(summaryCorrections.incorporatedInVersion)
      )
    )
    .orderBy(summaryCorrections.createdAt);

const markCorrectionsIncorporated = async (
  correctionIds: SummaryCorrectionRow['id'][],
  version: number,
  transaction: Transaction
) => {
  await transaction
    .update(summaryCorrections)
    .set({ incorporatedInVersion: version })
    .where(
      and(
        inArray(summaryCorrections.id, correctionIds),
        isNull(summaryCorrections.incorporatedInVersion)
      )
    );
};

const markConfirmed = async (
  summaryId: StoredSummary['id'],
  confirmRequestId: string,
  transaction: Transaction
) => {
  await transaction
    .update(preConsultationSummaries)
    .set({ confirmedByPatientAt: sql`now()`, confirmRequestId, updatedAt: sql`now()` })
    .where(eq(preConsultationSummaries.id, summaryId));
};

const listLatestDoctorContents = (preConsultationIds: PreConsultation['id'][]) =>
  db
    .selectDistinctOn([preConsultationSummaries.preConsultationId], {
      preConsultationId: preConsultationSummaries.preConsultationId,
      doctorContent: preConsultationSummaryVersions.doctorContent
    })
    .from(preConsultationSummaryVersions)
    .innerJoin(
      preConsultationSummaries,
      eq(preConsultationSummaries.id, preConsultationSummaryVersions.summaryId)
    )
    .where(inArray(preConsultationSummaries.preConsultationId, preConsultationIds))
    .orderBy(
      preConsultationSummaries.preConsultationId,
      desc(preConsultationSummaryVersions.number)
    );

export const summaryRepository = {
  listLatestDoctorContents,
  lockByPreConsultation,
  findLatestStoredVersion,
  hasBatch,
  insertCorrections,
  listPendingCorrections,
  markCorrectionsIncorporated,
  markConfirmed,
  findLatestVersion,
  listCorrections,
  countCorrectionBatches,
  insertGenerating,
  findByPreConsultation,
  insertVersion,
  moveStatus
};

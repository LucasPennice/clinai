import { sql } from 'drizzle-orm';
import {
  boolean,
  foreignKey,
  integer,
  pgTable,
  timestamp,
  unique,
  uuid
} from 'drizzle-orm/pg-core';
import {
  type DoctorSummaryContent,
  type PlainLanguageSummaryContent,
  PreConsultationSummaryStatus
} from '@clinai/domain';
import { preConsultations } from '@backend/schema/appointments.ts';
import { encryptedJson, encryptedText } from '@backend/schema/columns.ts';
import { plainLanguageSummarySection, summaryStatus } from '@backend/schema/enums.ts';

const instant = () => timestamp({ withTimezone: true });

export const preConsultationSummaries = pgTable(
  'pre_consultation_summaries',
  {
    id: uuid()
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    preConsultationId: uuid().notNull().unique(),
    status: summaryStatus().notNull().default(PreConsultationSummaryStatus.Generating),
    confirmedByPatientAt: instant(),
    confirmRequestId: uuid().unique(),
    createdAt: instant().notNull().defaultNow(),
    updatedAt: instant().notNull().defaultNow()
  },
  (table) => [
    foreignKey({
      name: 'pre_consultation_summaries_pre_consultation_fk',
      columns: [table.preConsultationId],
      foreignColumns: [preConsultations.id]
    }).onDelete('cascade')
  ]
);

export const preConsultationSummaryVersions = pgTable(
  'pre_consultation_summary_versions',
  {
    id: uuid()
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    summaryId: uuid().notNull(),
    number: integer().notNull(),
    doctorContent: encryptedJson<DoctorSummaryContent>()().notNull(),
    plainLanguageContent: encryptedJson<PlainLanguageSummaryContent>()().notNull(),
    includesHceHistory: boolean().notNull(),
    createdAt: instant().notNull().defaultNow()
  },
  (table) => [
    unique('summary_versions_summary_number_unique').on(table.summaryId, table.number),
    foreignKey({
      name: 'summary_versions_summary_fk',
      columns: [table.summaryId],
      foreignColumns: [preConsultationSummaries.id]
    }).onDelete('cascade')
  ]
);

export const summaryCorrections = pgTable(
  'summary_corrections',
  {
    id: uuid()
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    summaryId: uuid().notNull(),
    batchRequestId: uuid().notNull(),
    section: plainLanguageSummarySection().notNull(),
    text: encryptedText().notNull(),
    incorporatedInVersion: integer(),
    createdAt: instant().notNull().defaultNow()
  },
  (table) => [
    unique('summary_corrections_batch_section_unique').on(table.batchRequestId, table.section),
    foreignKey({
      name: 'summary_corrections_summary_fk',
      columns: [table.summaryId],
      foreignColumns: [preConsultationSummaries.id]
    }).onDelete('cascade')
  ]
);

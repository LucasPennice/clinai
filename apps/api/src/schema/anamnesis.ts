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
import { type ClinicalSummaryContent, PreConsultationSummaryStatus } from '@clinai/domain';
import { preConsultations } from '@backend/schema/appointments.ts';
import { encryptedJson, encryptedText } from '@backend/schema/columns.ts';
import {
  anamnesisMessageKind,
  anamnesisMessageSender,
  summaryStatus
} from '@backend/schema/enums.ts';
import { questionNodes } from '@backend/schema/questionTrees.ts';

const instant = () => timestamp({ withTimezone: true });

export const anamnesisMessages = pgTable(
  'anamnesis_messages',
  {
    id: uuid()
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    preConsultationId: uuid()
      .notNull()
      .references(() => preConsultations.id, { onDelete: 'cascade' }),
    order: integer().notNull(),
    sender: anamnesisMessageSender().notNull(),
    kind: anamnesisMessageKind().notNull(),
    questionNodeId: uuid().references(() => questionNodes.id, { onDelete: 'set null' }),
    text: encryptedText().notNull(),
    clientMessageId: uuid(),
    createdAt: instant().notNull().defaultNow()
  },
  (table) => [
    unique().on(table.preConsultationId, table.order),
    unique().on(table.preConsultationId, table.clientMessageId)
  ]
);

export const preConsultationSummaries = pgTable(
  'pre_consultation_summaries',
  {
    id: uuid()
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    preConsultationId: uuid().notNull().unique(),
    status: summaryStatus().notNull().default(PreConsultationSummaryStatus.Pending),
    content: encryptedJson<ClinicalSummaryContent>()(),
    plainLanguageContent: encryptedJson<ClinicalSummaryContent>()(),
    includesHceHistory: boolean().notNull().default(false),
    confirmedByPatientAt: instant(),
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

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
  AiFollowUpStatus,
  type ClinicalSummaryContent,
  PreConsultationSummaryStatus
} from '@clinai/domain';
import { preConsultations } from '@backend/schema/appointments.ts';
import { encryptedJson, encryptedText } from '@backend/schema/columns.ts';
import {
  aiFollowUpStatus,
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

export const aiFollowUps = pgTable('ai_follow_ups', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  preConsultationId: uuid()
    .notNull()
    .references(() => preConsultations.id, { onDelete: 'cascade' }),
  questionNodeId: uuid()
    .notNull()
    .references(() => questionNodes.id, { onDelete: 'cascade' }),
  triggerMessageId: uuid()
    .notNull()
    .unique()
    .references(() => anamnesisMessages.id, { onDelete: 'cascade' }),
  resumeNodeId: uuid().references(() => questionNodes.id, { onDelete: 'set null' }),
  status: aiFollowUpStatus().notNull().default(AiFollowUpStatus.Generating),
  question: encryptedText(),
  options: encryptedJson<string[]>()(),
  isPossibleAlarm: boolean().notNull().default(false),
  questionMessageId: uuid().references(() => anamnesisMessages.id, { onDelete: 'set null' }),
  actionRequestId: uuid().unique(),
  createdAt: instant().notNull().defaultNow(),
  updatedAt: instant().notNull().defaultNow()
});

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

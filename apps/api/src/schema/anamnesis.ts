import { sql } from 'drizzle-orm';
import { boolean, integer, pgTable, timestamp, unique, uuid } from 'drizzle-orm/pg-core';
import { AiFollowUpStatus } from '@clinai/domain';
import { preConsultations } from '@backend/schema/appointments.ts';
import { encryptedJson, encryptedText } from '@backend/schema/columns.ts';
import {
  aiFollowUpStatus,
  anamnesisMessageKind,
  anamnesisMessageSender,
  urgencySource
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
    alarmSource: urgencySource(),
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

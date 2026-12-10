import { sql } from 'drizzle-orm';
import { integer, jsonb, numeric, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { preConsultations } from '@backend/schema/appointments.ts';
import { aiUsageSource } from '@backend/schema/enums.ts';
import { users } from '@backend/schema/people.ts';

export const auditEvents = pgTable('audit_events', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: uuid().references(() => users.id, { onDelete: 'set null' }),
  action: text().notNull(),
  entityType: text().notNull(),
  entityId: text(),
  ipAddress: text(),
  device: text(),
  details: jsonb().$type<Record<string, unknown>>(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow()
});

export const aiUsage = pgTable('ai_usage', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  source: aiUsageSource().notNull(),
  preConsultationId: uuid().references(() => preConsultations.id, { onDelete: 'set null' }),
  model: text().notNull(),
  inputTokens: integer().notNull(),
  outputTokens: integer().notNull(),
  cacheCreationInputTokens: integer().notNull().default(0),
  cacheReadInputTokens: integer().notNull().default(0),
  costUsd: numeric({ precision: 12, scale: 6 }).notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow()
});

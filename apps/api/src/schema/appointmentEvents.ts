import { sql } from 'drizzle-orm';
import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { appointmentEventOutcome, externalAppointmentStatus } from '@backend/schema/enums.ts';

const instant = () => timestamp({ withTimezone: true });

export const appointmentEvents = pgTable('appointment_events', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  eventId: text().notNull().unique(),
  type: text().notNull(),
  appointmentExternalId: text().notNull(),
  patientHceId: text().notNull(),
  doctorExternalId: text().notNull(),
  specialtySlug: text().notNull(),
  startsAt: instant().notNull(),
  externalStatus: externalAppointmentStatus().notNull(),
  attentionStartedAt: instant(),
  attentionEndedAt: instant(),
  externalUpdatedAt: instant().notNull(),
  receivedAt: instant().notNull().defaultNow(),
  processedAt: instant(),
  outcome: appointmentEventOutcome()
});

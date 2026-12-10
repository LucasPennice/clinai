import { sql } from 'drizzle-orm';
import { boolean, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { AppointmentStatus, PreConsultationStatus } from '@clinai/domain';
import { appointmentStatus, preConsultationStatus, urgencySource } from '@backend/schema/enums.ts';
import { doctors, patients, specialties } from '@backend/schema/people.ts';
import { questionTrees } from '@backend/schema/questionTrees.ts';

const instant = () => timestamp({ withTimezone: true });

export const appointments = pgTable('appointments', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  externalId: text().notNull().unique(),
  patientId: uuid()
    .notNull()
    .references(() => patients.id, { onDelete: 'restrict' }),
  doctorId: uuid()
    .notNull()
    .references(() => doctors.id, { onDelete: 'restrict' }),
  specialtyId: uuid()
    .notNull()
    .references(() => specialties.id, { onDelete: 'restrict' }),
  startsAt: instant().notNull(),
  status: appointmentStatus().notNull().default(AppointmentStatus.Scheduled),
  attentionStartedAt: instant(),
  attentionEndedAt: instant(),
  externalUpdatedAt: instant().notNull(),
  recordFirstOpenedAt: instant(),
  createdAt: instant().notNull().defaultNow()
});

export const preConsultations = pgTable('pre_consultations', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  appointmentId: uuid()
    .notNull()
    .unique()
    .references(() => appointments.id, { onDelete: 'cascade' }),
  questionTreeId: uuid().references(() => questionTrees.id, { onDelete: 'restrict' }),
  status: preConsultationStatus().notNull().default(PreConsultationStatus.NotStarted),
  isUrgent: boolean().notNull().default(false),
  urgencySource: urgencySource(),
  aiConsentAccepted: boolean(),
  aiConsentDecidedAt: instant(),
  aiConsentTextVersion: text(),
  aiConsentRequestId: uuid(),
  startedAt: instant(),
  completedAt: instant(),
  createdAt: instant().notNull().defaultNow()
});

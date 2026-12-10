import { sql } from 'drizzle-orm';
import { foreignKey, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import {
  DiagnosisStatus,
  type DoctorAiComparisonContent,
  DoctorAiComparisonStatus
} from '@clinai/domain';
import { appointments } from '@backend/schema/appointments.ts';
import { encryptedJson, encryptedText } from '@backend/schema/columns.ts';
import {
  concordanceRating,
  diagnosisStatus,
  doctorAiComparisonStatus
} from '@backend/schema/enums.ts';
import { doctors } from '@backend/schema/people.ts';
import { aiImageInterpretations, attachedStudies } from '@backend/schema/studies.ts';

const instant = () => timestamp({ withTimezone: true });

export const icd10Codes = pgTable('icd10_codes', {
  code: text().primaryKey(),
  description: text().notNull(),
  searchText: text().notNull()
});

export const diagnoses = pgTable('diagnoses', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  appointmentId: uuid()
    .notNull()
    .unique()
    .references(() => appointments.id, { onDelete: 'cascade' }),
  doctorId: uuid()
    .notNull()
    .references(() => doctors.id, { onDelete: 'restrict' }),
  icd10Code: encryptedText().notNull(),
  note: encryptedText(),
  status: diagnosisStatus().notNull().default(DiagnosisStatus.Draft),
  sealedAt: instant(),
  createdAt: instant().notNull().defaultNow(),
  updatedAt: instant().notNull().defaultNow()
});

export const studyFindings = pgTable('study_findings', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  diagnosisId: uuid()
    .notNull()
    .references(() => diagnoses.id, { onDelete: 'cascade' }),
  attachedStudyId: uuid()
    .notNull()
    .references(() => attachedStudies.id, { onDelete: 'cascade' }),
  text: encryptedText().notNull()
});

export const concordanceEvaluations = pgTable(
  'concordance_evaluations',
  {
    id: uuid()
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    diagnosisId: uuid()
      .notNull()
      .references(() => diagnoses.id, { onDelete: 'cascade' }),
    aiImageInterpretationId: uuid().notNull().unique(),
    rating: concordanceRating().notNull(),
    comment: encryptedText(),
    createdAt: instant().notNull().defaultNow()
  },
  (table) => [
    foreignKey({
      name: 'concordance_evaluations_interpretation_fk',
      columns: [table.aiImageInterpretationId],
      foreignColumns: [aiImageInterpretations.id]
    }).onDelete('cascade')
  ]
);

export const doctorAiComparisons = pgTable(
  'doctor_ai_comparisons',
  {
    id: uuid()
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    diagnosisId: uuid()
      .notNull()
      .references(() => diagnoses.id, { onDelete: 'cascade' }),
    aiImageInterpretationId: uuid().notNull().unique(),
    status: doctorAiComparisonStatus().notNull().default(DoctorAiComparisonStatus.Generating),
    content: encryptedJson<DoctorAiComparisonContent>()(),
    createdAt: instant().notNull().defaultNow(),
    updatedAt: instant().notNull().defaultNow()
  },
  (table) => [
    foreignKey({
      name: 'doctor_ai_comparisons_interpretation_fk',
      columns: [table.aiImageInterpretationId],
      foreignColumns: [aiImageInterpretations.id]
    }).onDelete('cascade')
  ]
);

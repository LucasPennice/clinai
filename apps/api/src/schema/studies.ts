import { sql } from 'drizzle-orm';
import { foreignKey, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { AiImageInterpretationStatus } from '@clinai/domain';
import { preConsultations } from '@backend/schema/appointments.ts';
import { encryptedText } from '@backend/schema/columns.ts';
import { aiImageInterpretationStatus, studyFormat, studyType } from '@backend/schema/enums.ts';

const instant = () => timestamp({ withTimezone: true });

export const attachedStudies = pgTable('attached_studies', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  preConsultationId: uuid()
    .notNull()
    .references(() => preConsultations.id, { onDelete: 'cascade' }),
  type: studyType().notNull(),
  studyDate: encryptedText().notNull(),
  mimeType: studyFormat().notNull(),
  sizeBytes: integer().notNull(),
  storageKey: text().notNull().unique(),
  createdAt: instant().notNull().defaultNow(),
  deletedAt: instant()
});

export const aiImageInterpretations = pgTable(
  'ai_image_interpretations',
  {
    id: uuid()
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    attachedStudyId: uuid().notNull().unique(),
    status: aiImageInterpretationStatus().notNull().default(AiImageInterpretationStatus.Pending),
    model: text().notNull(),
    modelVersion: text().notNull(),
    interpretation: encryptedText(),
    createdAt: instant().notNull().defaultNow()
  },
  (table) => [
    foreignKey({
      name: 'ai_image_interpretations_attached_study_fk',
      columns: [table.attachedStudyId],
      foreignColumns: [attachedStudies.id]
    }).onDelete('cascade')
  ]
);

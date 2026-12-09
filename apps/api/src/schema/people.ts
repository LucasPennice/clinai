import { sql } from 'drizzle-orm';
import { integer, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { type Sex, UserStatus } from '@clinai/domain';
import {
  blindIndexed,
  encryptedText,
  normalizeDni,
  normalizeEmail
} from '@backend/schema/columns.ts';
import { userRole, userStatus } from '@backend/schema/enums.ts';

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();

export const specialties = pgTable('specialties', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  slug: text().notNull().unique(),
  name: text().notNull()
});

export const users = pgTable('users', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  role: userRole().notNull(),
  status: userStatus().notNull().default(UserStatus.Active),
  firstName: encryptedText().notNull(),
  lastName: encryptedText().notNull(),
  email: encryptedText().notNull(),
  emailIndex: blindIndexed(normalizeEmail)().notNull().unique(),
  passwordHash: text().notNull(),
  failedLoginAttempts: integer().notNull().default(0),
  blockedUntil: timestamp({ withTimezone: true }),
  lastAccessAt: timestamp({ withTimezone: true }),
  createdAt: createdAt()
});

export const patients = pgTable('patients', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: uuid()
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  dni: encryptedText().notNull(),
  dniIndex: blindIndexed(normalizeDni)().notNull().unique(),
  birthDate: encryptedText().notNull(),
  sex: encryptedText().$type<Sex>().notNull(),
  phone: encryptedText(),
  hceId: text().unique()
});

export const doctors = pgTable('doctors', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: uuid()
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  licenseNumber: text().notNull().unique(),
  externalId: text().notNull().unique()
});

export const doctorSpecialties = pgTable(
  'doctor_specialties',
  {
    doctorId: uuid()
      .notNull()
      .references(() => doctors.id, { onDelete: 'cascade' }),
    specialtyId: uuid()
      .notNull()
      .references(() => specialties.id, { onDelete: 'restrict' })
  },
  (table) => [primaryKey({ columns: [table.doctorId, table.specialtyId] })]
);

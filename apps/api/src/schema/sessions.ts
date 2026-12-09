import { sql } from 'drizzle-orm';
import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { clientPlatform } from '@backend/schema/enums.ts';
import { users } from '@backend/schema/people.ts';

const instant = () => timestamp({ withTimezone: true });

export const sessions = pgTable('sessions', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: uuid()
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  familyId: uuid().notNull(),
  tokenHash: text().notNull().unique(),
  platform: clientPlatform().notNull(),
  expiresAt: instant().notNull(),
  rotatedAt: instant(),
  revokedAt: instant(),
  createdAt: instant().notNull().defaultNow()
});

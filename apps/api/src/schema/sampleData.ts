import { sql } from 'drizzle-orm';
import { integer, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';

export const sampleDataSets = pgTable('sample_data_sets', {
  id: uuid()
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  seed: integer().notNull(),
  generatedAt: timestamp({ withTimezone: true }).notNull().defaultNow()
});

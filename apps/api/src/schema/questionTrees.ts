import { sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid
} from 'drizzle-orm/pg-core';
import { questionNodeType, questionTreeStatus } from '@backend/schema/enums.ts';
import { specialties, users } from '@backend/schema/people.ts';

export const questionTrees = pgTable(
  'question_trees',
  {
    id: uuid()
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    specialtyId: uuid()
      .notNull()
      .references(() => specialties.id, { onDelete: 'restrict' }),
    version: integer().notNull(),
    status: questionTreeStatus().notNull(),
    authorId: uuid().references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow()
  },
  (table) => [unique().on(table.specialtyId, table.version)]
);

export const questionNodes = pgTable(
  'question_nodes',
  {
    id: uuid()
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    treeId: uuid()
      .notNull()
      .references(() => questionTrees.id, { onDelete: 'cascade' }),
    key: text().notNull(),
    text: text().notNull(),
    type: questionNodeType().notNull(),
    isInitial: boolean().notNull().default(false),
    nextNodeId: uuid().references((): AnyPgColumn => questionNodes.id, { onDelete: 'set null' })
  },
  (table) => [unique().on(table.treeId, table.key)]
);

export const questionNodeOptions = pgTable(
  'question_node_options',
  {
    id: uuid()
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    nodeId: uuid()
      .notNull()
      .references(() => questionNodes.id, { onDelete: 'cascade' }),
    position: integer().notNull(),
    text: text().notNull(),
    nextNodeId: uuid().references(() => questionNodes.id, { onDelete: 'set null' }),
    isAlarmSymptom: boolean().notNull().default(false),
    isExclusive: boolean().notNull().default(false),
    isOther: boolean().notNull().default(false)
  },
  (table) => [unique().on(table.nodeId, table.position)]
);

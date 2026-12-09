import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { env } from '@backend/infra/env.ts';
import * as schema from '@backend/schema/index.ts';

const CONNECT_TIMEOUT_SECONDS = 5;
const IDLE_TIMEOUT_SECONDS = 30;

export const sql = postgres(env.DATABASE_URL, {
  connect_timeout: CONNECT_TIMEOUT_SECONDS,
  idle_timeout: IDLE_TIMEOUT_SECONDS
});

export const db = drizzle(sql, { schema, casing: 'snake_case' });

export type Database = typeof db;

export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];

export const runInTransaction = <T>(work: (transaction: Transaction) => Promise<T>) =>
  db.transaction(work);

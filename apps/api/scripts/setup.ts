import { sql as drizzleSql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { db, runInTransaction, sql } from '@backend/infra/db.ts';
import { resetQueues } from '@backend/infra/queue.ts';
import { seedDatabase } from './seed.ts';

const MIGRATIONS_FOLDER = new URL('../drizzle', import.meta.url).pathname;

const steps = new Set(process.argv.slice(2));
const runAll = steps.size === 0;

if (runAll || steps.has('reset')) {
  await db.execute(drizzleSql`set client_min_messages = warning`);
  await db.execute(drizzleSql`drop schema if exists public cascade`);
  await db.execute(drizzleSql`drop schema if exists drizzle cascade`);
  await db.execute(drizzleSql`create schema public`);
  await resetQueues();
  console.log('Database and queues reset.');
}

if (runAll || steps.has('migrate')) {
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  console.log('Migrations applied.');
}

if (runAll || steps.has('seed')) {
  await runInTransaction(seedDatabase);
  console.log('Seed loaded.');
}

await sql.end();

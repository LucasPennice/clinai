import { sql as drizzleSql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { hasRoomForTodaySlots } from '@clinai/utils';
import { encryptFile } from '@backend/infra/crypto.ts';
import { db, runInTransaction, sql } from '@backend/infra/db.ts';
import { resetQueues } from '@backend/infra/queue.ts';
import { putObject } from '@backend/infra/r2.ts';
import { seedDatabase } from './seed.ts';
import { DEFAULT_SAMPLE_HISTORY_SEED } from './seedSampleHistoryData.ts';

const MIGRATIONS_FOLDER = new URL('../drizzle', import.meta.url).pathname;

const SAMPLE_HISTORY_FLAG = '--sample-history';

const args = process.argv.slice(2);
const steps = new Set(args.filter((arg) => !arg.startsWith('--')));
const runAll = steps.size === 0;
const sampleHistoryArg = args.find((arg) => arg.startsWith(SAMPLE_HISTORY_FLAG));
const sampleHistorySeed = sampleHistoryArg
  ? Number(sampleHistoryArg.split('=')[1] ?? DEFAULT_SAMPLE_HISTORY_SEED)
  : null;

const seeds = runAll || steps.has('seed');

if (seeds && !hasRoomForTodaySlots(new Date())) {
  console.error(
    "Too late in the clinic's day to seed today's agenda: run the seed before 23:15 clinic time."
  );
  process.exit(1);
}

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

if (seeds) {
  const uploads = await runInTransaction((transaction) =>
    seedDatabase(transaction, { sampleHistorySeed })
  );

  for (const upload of uploads) {
    await putObject(upload.key, encryptFile(upload.content));
  }

  console.log(
    sampleHistorySeed === null
      ? 'Seed loaded.'
      : `Seed loaded with sample history (seed ${sampleHistorySeed}).`
  );
}

await sql.end();

import assert from 'node:assert/strict';
import { and, eq, sql as drizzleSql } from 'drizzle-orm';
import { AgendaFilter } from '@clinai/domain';
import { db, sql } from '@backend/infra/db.ts';
import { auditEvents } from '@backend/schema/index.ts';

const urgentReads = await db
  .select({ userId: auditEvents.userId, details: auditEvents.details })
  .from(auditEvents)
  .where(
    and(
      eq(auditEvents.action, 'appointment_list_read'),
      eq(drizzleSql`${auditEvents.details} ->> 'filter'`, AgendaFilter.Urgent)
    )
  );

assert.equal(urgentReads.length, 1, 'one audit event per agenda read');

const [urgentRead] = urgentReads;

assert.ok(urgentRead?.userId, 'the event names the doctor');
assert.match(String(urgentRead.details?.date), /^\d{4}-\d{2}-\d{2}$/, 'the event keeps the date');
assert.ok(
  Array.isArray(urgentRead.details?.appointmentIds),
  'the event keeps the appointments shown'
);
assert.equal(urgentRead.details.appointmentIds.length, 1, 'only the urgent appointment was shown');

await sql.end();

console.log(
  'Agenda audit: one event per read with the doctor, the date and the appointments shown.'
);
process.exit(0);

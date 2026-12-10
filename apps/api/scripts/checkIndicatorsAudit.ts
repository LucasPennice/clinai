import assert from 'node:assert/strict';
import { UserRole } from '@clinai/domain';
import { and, eq } from 'drizzle-orm';
import { db, sql } from '@backend/infra/db.ts';
import { auditEvents, users } from '@backend/schema/index.ts';

const eventsOf = (action: string) =>
  db
    .select({ role: users.role, details: auditEvents.details })
    .from(auditEvents)
    .innerJoin(users, eq(users.id, auditEvents.userId))
    .where(and(eq(auditEvents.entityType, 'indicators'), eq(auditEvents.action, action)));

const rolesOf = async (action: string) =>
  (await eventsOf(action)).map((event) => event.role).sort();

assert.deepEqual(
  await rolesOf('indicators_read'),
  [
    UserRole.Admin,
    UserRole.Admin,
    UserRole.Admin,
    UserRole.Doctor,
    UserRole.Doctor,
    UserRole.Doctor
  ],
  'every read of the indicators is audited'
);
assert.deepEqual(
  await rolesOf('indicator_cases_read'),
  [UserRole.Admin, UserRole.Doctor, UserRole.Doctor, UserRole.Doctor],
  'every read of the cases is audited'
);
assert.deepEqual(
  await rolesOf('indicators_exported'),
  [UserRole.Admin, UserRole.Doctor],
  'every export is audited'
);

const denied = await eventsOf('indicators_denied');

assert.deepEqual(
  denied.map((event) => event.role).sort(),
  [UserRole.Doctor, UserRole.Doctor, UserRole.Patient, UserRole.Patient],
  'a patient and a doctor who filters are audited as denied'
);
assert.ok(
  denied.some((event) => event.role === UserRole.Doctor && event.details?.doctorId),
  'the denied filter is recorded'
);

const casesRead = await eventsOf('indicator_cases_read');

assert.ok(
  casesRead.some((event) => event.details?.indicator === 'concordance'),
  'the read cases record which indicator'
);

await sql.end();

console.log('Indicators: reads, case lists, exports and denials are audited.');
process.exit(0);

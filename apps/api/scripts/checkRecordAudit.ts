import assert from 'node:assert/strict';
import { and, eq, isNotNull, sql as drizzleSql } from 'drizzle-orm';
import { HceHistoryAvailability } from '@clinai/domain';
import { db, sql } from '@backend/infra/db.ts';
import { appointments, auditEvents } from '@backend/schema/index.ts';
import { PATIENTS } from './seedData.ts';

const completedAppointmentId = PATIENTS[0]!.appointmentId;

const recordReads = await db
  .select({ userId: auditEvents.userId, details: auditEvents.details })
  .from(auditEvents)
  .where(
    and(
      eq(auditEvents.action, 'appointment_record_read'),
      eq(auditEvents.entityId, completedAppointmentId)
    )
  );
const firstOpenings = recordReads.filter((read) => read.details?.isFirstOpening === true);

assert.ok(recordReads.length >= 2, 'every opening of the record is audited');
assert.equal(firstOpenings.length, 1, 'only one opening is the first');
assert.ok(firstOpenings[0]?.userId, 'the first opening names the doctor');

const [opened] = await db
  .select({ firstOpenedAt: appointments.recordFirstOpenedAt })
  .from(appointments)
  .where(
    and(eq(appointments.id, completedAppointmentId), isNotNull(appointments.recordFirstOpenedAt))
  );

assert.ok(opened, 'the first opening time is stored on the appointment');

const denials = await db
  .select({ userId: auditEvents.userId })
  .from(auditEvents)
  .where(
    and(
      eq(auditEvents.action, 'appointment_record_denied'),
      eq(auditEvents.entityId, completedAppointmentId)
    )
  );

assert.ok(denials.length >= 2, 'the other doctor and the patient are audited as denied');

const unavailableReads = await db
  .select({ id: auditEvents.id })
  .from(auditEvents)
  .where(
    and(
      eq(auditEvents.action, 'appointment_hce_history_read'),
      eq(drizzleSql`${auditEvents.details} ->> 'availability'`, HceHistoryAvailability.Unavailable)
    )
  );

assert.ok(unavailableReads.length >= 1, 'a read during the HCE outage is audited as unavailable');

await sql.end();

console.log(
  'Record audit: every opening audited, one first opening stored, denials and HCE outage recorded.'
);
process.exit(0);

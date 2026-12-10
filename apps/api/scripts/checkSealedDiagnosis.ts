import assert from 'node:assert/strict';
import { tryCatch } from '@clinai/utils';
import { and, eq } from 'drizzle-orm';
import { db, sql } from '@backend/infra/db.ts';
import { attachedStudies, auditEvents, diagnoses, studyFindings } from '@backend/schema/index.ts';

const SEALED_APPOINTMENT_ID = '00000000-0000-4000-8000-000000001003';
const DRAFTED_APPOINTMENT_ID = '00000000-0000-4000-8000-000000001001';

const [sealed] = await db
  .select({ id: diagnoses.id, note: diagnoses.note, sealedAt: diagnoses.sealedAt })
  .from(diagnoses)
  .where(eq(diagnoses.appointmentId, SEALED_APPOINTMENT_ID));

assert.ok(sealed?.sealedAt, 'the Postman run sealed the diagnosis of the urgent appointment');

const [, updateError] = await tryCatch(
  db.update(diagnoses).set({ note: 'Cambio directo' }).where(eq(diagnoses.id, sealed.id))
);
const [, deleteError] = await tryCatch(db.delete(diagnoses).where(eq(diagnoses.id, sealed.id)));
const [study] = await db.select({ id: attachedStudies.id }).from(attachedStudies).limit(1);
const [, findingError] = await tryCatch(
  db
    .insert(studyFindings)
    .values({ diagnosisId: sealed.id, attachedStudyId: study!.id, text: 'Agregado' })
);

assert.ok(updateError, 'a direct UPDATE on a sealed diagnosis fails');
assert.ok(deleteError, 'a direct DELETE on a sealed diagnosis fails');
assert.ok(findingError, 'a finding cannot be added to a sealed diagnosis');

const [unchanged] = await db
  .select({ note: diagnoses.note, sealedAt: diagnoses.sealedAt })
  .from(diagnoses)
  .where(eq(diagnoses.id, sealed.id));

assert.deepEqual(unchanged, { note: sealed.note, sealedAt: sealed.sealedAt });

const countEvents = async (appointmentId: string, action: string) =>
  (
    await db
      .select({ id: auditEvents.id })
      .from(auditEvents)
      .where(and(eq(auditEvents.entityId, appointmentId), eq(auditEvents.action, action)))
  ).length;

assert.equal(
  await countEvents(SEALED_APPOINTMENT_ID, 'diagnosis_sealed'),
  1,
  'the seal is audited'
);
assert.equal(
  await countEvents(DRAFTED_APPOINTMENT_ID, 'diagnosis_draft_saved'),
  2,
  'each draft save is audited'
);
assert.equal(
  await countEvents(DRAFTED_APPOINTMENT_ID, 'diagnosis_read'),
  2,
  'each read is audited'
);
assert.equal(
  await countEvents(DRAFTED_APPOINTMENT_ID, 'diagnosis_denied'),
  5,
  'the other doctor, the patient and the admin are audited'
);

await sql.end();

console.log('Sealed diagnosis: the database rejects changes to it and every action is audited.');
process.exit(0);

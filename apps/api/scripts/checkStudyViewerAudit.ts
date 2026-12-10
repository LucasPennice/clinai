import assert from 'node:assert/strict';
import { and, eq } from 'drizzle-orm';
import { db, sql } from '@backend/infra/db.ts';
import { auditEvents } from '@backend/schema/index.ts';

const VIEWED_STUDY_ID = '00000000-0000-4000-8000-0000000038a1';

const eventsFor = (action: 'study_content_read' | 'study_denied') =>
  db
    .select({ userId: auditEvents.userId })
    .from(auditEvents)
    .where(and(eq(auditEvents.action, action), eq(auditEvents.entityId, VIEWED_STUDY_ID)));

const reads = await eventsFor('study_content_read');
const denials = await eventsFor('study_denied');

assert.equal(reads.length, 2, 'the doctor and the patient reads are audited');
assert.ok(
  reads.every((read) => read.userId),
  'each read names who opened the study'
);
assert.equal(denials.length, 3, 'the other doctor, the other patient and the admin are audited');

await sql.end();

console.log('Study viewer audit: every read and every denial of the study is recorded.');
process.exit(0);

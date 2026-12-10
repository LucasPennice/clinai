import assert from 'node:assert/strict';
import { ConcordanceRating } from '@clinai/domain';
import { tryCatch } from '@clinai/utils';
import { and, eq } from 'drizzle-orm';
import { db, sql } from '@backend/infra/db.ts';
import {
  aiImageInterpretations,
  auditEvents,
  concordanceEvaluations
} from '@backend/schema/index.ts';

const RATED_APPOINTMENT_ID = '00000000-0000-4000-8000-000000001002';
const LOCKED_APPOINTMENT_ID = '00000000-0000-4000-8000-000000001004';
const READY_XRAY_ID = '00000000-0000-4000-8000-0000000057a1';
const LATE_XRAY_ID = '00000000-0000-4000-8000-0000000057b1';
const LATE_XRAY_COMMENT = 'La IA agrega un derrame que no veo en la placa.';

const evaluationOf = async (attachedStudyId: string) => {
  const [row] = await db
    .select({
      id: concordanceEvaluations.id,
      rating: concordanceEvaluations.rating,
      comment: concordanceEvaluations.comment
    })
    .from(concordanceEvaluations)
    .innerJoin(
      aiImageInterpretations,
      eq(aiImageInterpretations.id, concordanceEvaluations.aiImageInterpretationId)
    )
    .where(eq(aiImageInterpretations.attachedStudyId, attachedStudyId));

  return row;
};

const ready = await evaluationOf(READY_XRAY_ID);
const late = await evaluationOf(LATE_XRAY_ID);

assert.equal(ready?.rating, ConcordanceRating.DoesNotMatch, 'the first rating is stored as sent');
assert.equal(ready.comment, null, 'a rating without comment stores none');
assert.deepEqual(
  { rating: late?.rating, comment: late?.comment },
  { rating: ConcordanceRating.Partial, comment: LATE_XRAY_COMMENT },
  'the second rating keeps its comment'
);

const [, updateError] = await tryCatch(
  db
    .update(concordanceEvaluations)
    .set({ rating: ConcordanceRating.Matches })
    .where(eq(concordanceEvaluations.id, ready.id))
);

assert.ok(updateError, 'a direct UPDATE on an evaluation fails');
assert.equal((await evaluationOf(READY_XRAY_ID))?.rating, ConcordanceRating.DoesNotMatch);

const [rawComment] = await sql<{ comment: string }[]>`
  select comment from concordance_evaluations where id = ${late!.id}
`;

assert.notEqual(rawComment?.comment, LATE_XRAY_COMMENT, 'the comment is encrypted at rest');

const countEvents = async (appointmentId: string, action: string) =>
  (
    await db
      .select({ id: auditEvents.id })
      .from(auditEvents)
      .where(and(eq(auditEvents.entityId, appointmentId), eq(auditEvents.action, action)))
  ).length;

assert.equal(
  await countEvents(RATED_APPOINTMENT_ID, 'concordance_evaluated'),
  2,
  'each stored rating is audited'
);
assert.equal(
  await countEvents(RATED_APPOINTMENT_ID, 'ai_analysis_read'),
  2,
  'each read is audited'
);
assert.equal(
  await countEvents(RATED_APPOINTMENT_ID, 'ai_analysis_denied'),
  3,
  'the other doctor and the patient are audited'
);
assert.equal(
  await countEvents(LOCKED_APPOINTMENT_ID, 'ai_analysis_read'),
  0,
  'a locked analysis is not read'
);

await sql.end();

console.log('Concordance: ratings are stored once, never change, and every action is audited.');
process.exit(0);

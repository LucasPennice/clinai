import assert from 'node:assert/strict';
import { eq, inArray } from 'drizzle-orm';
import { AiImageInterpretationStatus } from '@clinai/domain';
import { db, sql } from '@backend/infra/db.ts';
import { isJobQueued, QueueName } from '@backend/infra/queue.ts';
import { aiImageInterpretations, attachedStudies } from '@backend/schema/index.ts';

const CHEST_XRAY_ID = '00000000-0000-4000-8000-0000000038a1';
const LAB_PDF_ID = '00000000-0000-4000-8000-0000000038b1';
const REMOVED_XRAY_ID = '00000000-0000-4000-8000-0000000038e1';
const FUTURE_DATE_ID = '00000000-0000-4000-8000-0000000038a9';

const jobIdFor = (studyId: string) => `${QueueName.StudyImageAnalysis}-${studyId}`;

const rows = await db
  .select({
    id: attachedStudies.id,
    deletedAt: attachedStudies.deletedAt,
    status: aiImageInterpretations.status
  })
  .from(attachedStudies)
  .innerJoin(aiImageInterpretations, eq(aiImageInterpretations.attachedStudyId, attachedStudies.id))
  .where(inArray(attachedStudies.id, [CHEST_XRAY_ID, LAB_PDF_ID, REMOVED_XRAY_ID, FUTURE_DATE_ID]));

const byId = new Map(rows.map((row) => [row.id, row]));

assert.equal(byId.get(CHEST_XRAY_ID)?.status, AiImageInterpretationStatus.Pending);
assert.ok(await isJobQueued(QueueName.StudyImageAnalysis, jobIdFor(CHEST_XRAY_ID)));

assert.equal(byId.get(LAB_PDF_ID)?.status, AiImageInterpretationStatus.Unsupported);
assert.ok(!(await isJobQueued(QueueName.StudyImageAnalysis, jobIdFor(LAB_PDF_ID))));

assert.ok(byId.get(REMOVED_XRAY_ID)?.deletedAt, 'a removed study keeps its record');
assert.ok(!byId.has(FUTURE_DATE_ID), 'a rejected upload stores nothing');

await sql.end();

console.log(
  'Study uploads: chest X-ray pending with its analysis job, lab PDF unsupported without one, removed study kept for audit.'
);
process.exit(0);

import assert from 'node:assert/strict';
import { and, eq, inArray } from 'drizzle-orm';
import { AiImageInterpretationStatus } from '@clinai/domain';
import { db, sql } from '@backend/infra/db.ts';
import { aiImageInterpretations, attachedStudies, auditEvents } from '@backend/schema/index.ts';

const UPLOADED_XRAY_ID = '00000000-0000-4000-8000-0000000038a1';
const FINDING_XRAY_ID = '00000000-0000-4000-8000-0000000041a1';
const FAILED_XRAY_ID = '00000000-0000-4000-8000-0000000041b1';
const REMOVED_MID_ANALYSIS_ID = '00000000-0000-4000-8000-0000000041c1';
const MOCK_MODEL = 'medgemma-4b-it';
const MOCK_MODEL_VERSION = 'mock';
const FINDING_TEXT =
  'Opacidad alveolar en el lóbulo inferior derecho compatible con consolidación. Silueta cardíaca de tamaño normal. Sin derrame pleural. Sugiere proceso neumónico.';
const STUDY_IDS = [UPLOADED_XRAY_ID, FINDING_XRAY_ID, FAILED_XRAY_ID, REMOVED_MID_ANALYSIS_ID];

const interpretations = await db
  .select({
    id: attachedStudies.id,
    deletedAt: attachedStudies.deletedAt,
    status: aiImageInterpretations.status,
    model: aiImageInterpretations.model,
    modelVersion: aiImageInterpretations.modelVersion,
    interpretation: aiImageInterpretations.interpretation
  })
  .from(attachedStudies)
  .innerJoin(aiImageInterpretations, eq(aiImageInterpretations.attachedStudyId, attachedStudies.id))
  .where(inArray(attachedStudies.id, STUDY_IDS));

const audits = await db
  .select({
    entityId: auditEvents.entityId,
    action: auditEvents.action,
    userId: auditEvents.userId
  })
  .from(auditEvents)
  .where(
    and(eq(auditEvents.entityType, 'attached_study'), inArray(auditEvents.entityId, STUDY_IDS))
  );

const byId = new Map(interpretations.map((row) => [row.id, row]));
const analysisAuditsOf = (studyId: string) =>
  audits
    .filter((audit) => audit.entityId === studyId && audit.action.startsWith('study_analysis_'))
    .map(({ action, userId }) => ({ action, userId }));

const uploaded = byId.get(UPLOADED_XRAY_ID);
assert.deepEqual(
  { status: uploaded?.status, model: uploaded?.model, modelVersion: uploaded?.modelVersion },
  {
    status: AiImageInterpretationStatus.Completed,
    model: MOCK_MODEL,
    modelVersion: MOCK_MODEL_VERSION
  },
  'the chest X-ray uploaded in #38 is interpreted'
);

assert.deepEqual(
  byId.get(FINDING_XRAY_ID),
  {
    id: FINDING_XRAY_ID,
    deletedAt: null,
    status: AiImageInterpretationStatus.Completed,
    model: MOCK_MODEL,
    modelVersion: MOCK_MODEL_VERSION,
    interpretation: FINDING_TEXT
  },
  'an uploaded chest X-ray ends completed with its model, version and text'
);
assert.deepEqual(analysisAuditsOf(FINDING_XRAY_ID), [
  { action: 'study_analysis_completed', userId: null }
]);

assert.deepEqual(
  byId.get(FAILED_XRAY_ID),
  {
    id: FAILED_XRAY_ID,
    deletedAt: null,
    status: AiImageInterpretationStatus.Failed,
    model: null,
    modelVersion: null,
    interpretation: null
  },
  'three failed attempts end failed'
);
assert.deepEqual(analysisAuditsOf(FAILED_XRAY_ID), [
  { action: 'study_analysis_failed', userId: null }
]);

const removed = byId.get(REMOVED_MID_ANALYSIS_ID);
assert.ok(removed?.deletedAt, 'the study removed mid-analysis is marked deleted');
assert.equal(removed.status, AiImageInterpretationStatus.Pending);
assert.equal(removed.interpretation, null, 'no interpretation is stored for a removed study');
assert.deepEqual(analysisAuditsOf(REMOVED_MID_ANALYSIS_ID), [
  { action: 'study_analysis_discarded', userId: null }
]);

await sql.end();

console.log(
  'Study analysis: chest X-ray completed with model and version, failed after three attempts, result discarded for a study removed mid-analysis, every outcome audited.'
);
process.exit(0);

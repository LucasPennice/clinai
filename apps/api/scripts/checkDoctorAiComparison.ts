import assert from 'node:assert/strict';
import { and, eq, inArray } from 'drizzle-orm';
import { AiUsageSource, DoctorAiComparisonStatus } from '@clinai/domain';
import { db, sql } from '@backend/infra/db.ts';
import {
  aiImageInterpretations,
  aiUsage,
  attachedStudies,
  auditEvents,
  diagnoses,
  doctorAiComparisons,
  preConsultations
} from '@backend/schema/index.ts';

const COMPLETA_APPOINTMENT_ID = '00000000-0000-4000-8000-000000001001';
const INCOMPLETA_APPOINTMENT_ID = '00000000-0000-4000-8000-000000001002';
const READY_XRAY_ID = '00000000-0000-4000-8000-0000000057a1';
const LATE_XRAY_ID = '00000000-0000-4000-8000-0000000057b1';
const COMPARISON_ATTEMPTS = 3;
const MOCK_COMPARISON = {
  matches: [
    'Ambos describen una consolidación en la base pulmonar derecha compatible con neumonía.'
  ],
  differences: [
    'El médico no menciona el tamaño de la silueta cardíaca; MedGemma la describe como normal.'
  ],
  additionalAiHypotheses: [
    'MedGemma señala ausencia de derrame pleural, no registrada por el médico.'
  ]
};

const comparisons = await db
  .select({
    id: doctorAiComparisons.id,
    appointmentId: diagnoses.appointmentId,
    attachedStudyId: aiImageInterpretations.attachedStudyId,
    preConsultationId: attachedStudies.preConsultationId,
    status: doctorAiComparisons.status,
    content: doctorAiComparisons.content,
    createdAt: doctorAiComparisons.createdAt,
    sealedAt: diagnoses.sealedAt
  })
  .from(doctorAiComparisons)
  .innerJoin(diagnoses, eq(diagnoses.id, doctorAiComparisons.diagnosisId))
  .innerJoin(
    aiImageInterpretations,
    eq(aiImageInterpretations.id, doctorAiComparisons.aiImageInterpretationId)
  )
  .innerJoin(attachedStudies, eq(attachedStudies.id, aiImageInterpretations.attachedStudyId))
  .where(inArray(diagnoses.appointmentId, [COMPLETA_APPOINTMENT_ID, INCOMPLETA_APPOINTMENT_ID]));

const ofAppointment = (appointmentId: string) =>
  comparisons.filter((comparison) => comparison.appointmentId === appointmentId);
const ofStudy = (studyId: string) =>
  comparisons.find((comparison) => comparison.attachedStudyId === studyId);

const [failed, ...otherCompletaComparisons] = ofAppointment(COMPLETA_APPOINTMENT_ID);
assert.equal(otherCompletaComparisons.length, 0, 'Completa has one chest X-ray, so one comparison');
assert.deepEqual(
  { status: failed?.status, content: failed?.content },
  { status: DoctorAiComparisonStatus.Failed, content: null },
  'three invalid outputs leave the comparison failed'
);

const [completaPreConsultation] = await db
  .select({ id: preConsultations.id })
  .from(preConsultations)
  .where(eq(preConsultations.appointmentId, COMPLETA_APPOINTMENT_ID));
const comparisonUsage = await db
  .select({ id: aiUsage.id })
  .from(aiUsage)
  .where(
    and(
      eq(aiUsage.source, AiUsageSource.DoctorAiComparison),
      eq(aiUsage.preConsultationId, completaPreConsultation!.id)
    )
  );
assert.equal(
  comparisonUsage.length,
  COMPARISON_ATTEMPTS,
  'each failed attempt is recorded as comparison usage'
);

assert.equal(ofAppointment(INCOMPLETA_APPOINTMENT_ID).length, 2, 'one comparison per chest X-ray');

const ready = ofStudy(READY_XRAY_ID);
assert.deepEqual(
  { status: ready?.status, content: ready?.content },
  { status: DoctorAiComparisonStatus.Ready, content: MOCK_COMPARISON },
  'the chest X-ray analyzed before the seal gets a ready comparison with the three lists'
);

const late = ofStudy(LATE_XRAY_ID);
assert.deepEqual(
  { status: late?.status, content: late?.content },
  { status: DoctorAiComparisonStatus.Ready, content: MOCK_COMPARISON },
  'the chest X-ray interpreted after the seal gets its own comparison'
);

const [lateInterpretation] = await db
  .select({ status: aiImageInterpretations.status })
  .from(aiImageInterpretations)
  .where(eq(aiImageInterpretations.attachedStudyId, LATE_XRAY_ID));
assert.equal(lateInterpretation?.status, 'completed', 'the late chest X-ray ends interpreted');
assert.ok(
  late && late.sealedAt && late.createdAt > late.sealedAt,
  'the late comparison is created after the seal'
);

const audits = await db
  .select({
    entityId: auditEvents.entityId,
    action: auditEvents.action,
    userId: auditEvents.userId
  })
  .from(auditEvents)
  .where(
    and(
      eq(auditEvents.entityType, 'doctor_ai_comparison'),
      inArray(
        auditEvents.entityId,
        comparisons.map((comparison) => comparison.id)
      )
    )
  );
const auditOf = (id: string | undefined) =>
  audits.filter((audit) => audit.entityId === id).map(({ action, userId }) => ({ action, userId }));

assert.deepEqual(auditOf(failed?.id), [{ action: 'doctor_ai_comparison_failed', userId: null }]);
assert.deepEqual(auditOf(ready?.id), [{ action: 'doctor_ai_comparison_ready', userId: null }]);
assert.deepEqual(auditOf(late?.id), [{ action: 'doctor_ai_comparison_ready', userId: null }]);

await sql.end();

console.log('Doctor-AI comparison: ready, late and failed comparisons are stored and audited.');

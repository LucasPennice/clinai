import { CLAUDE_MODEL } from '@clinai/config';
import {
  AiImageInterpretationStatus,
  AiUsageSource,
  AppointmentStatus,
  ConcordanceRating,
  DiagnosisStatus,
  DoctorAiComparisonStatus,
  PreConsultationStatus,
  PreConsultationSummaryStatus,
  UrgencySource
} from '@clinai/domain';
import {
  aiUsage,
  appointments,
  concordanceEvaluations,
  diagnoses,
  doctorAiComparisons,
  preConsultations,
  preConsultationSummaries,
  preConsultationSummaryVersions,
  sampleDataSets
} from '@backend/schema/index.ts';
import { eq } from 'drizzle-orm';
import {
  COMPLETED_SUMMARY,
  CONSENT_TEXT_VERSION,
  DOCTORS,
  SEED_COMPARISON_CONTENT
} from './seedData.ts';
import { createSeedRandom, type SeedRandom } from './seedRandom.ts';
import { DAY_MS, insertPatientRow, insertSeedStudy, type SeedContext } from './seedRecords.ts';
import {
  SAMPLE_DIAGNOSIS_CODES,
  SAMPLE_EVALUATION_COMMENTS,
  SAMPLE_HISTORY_DAY_STEP,
  SAMPLE_HISTORY_FIRST_DAY_AGO,
  SAMPLE_HISTORY_LAST_DAY_AGO,
  SAMPLE_HISTORY_SLOT_HOURS,
  SAMPLE_OUTCOME_THRESHOLDS,
  SAMPLE_PATIENTS,
  SAMPLE_RATING_WEIGHTS,
  SampleOutcome
} from './seedSampleHistoryData.ts';

const MINUTE_MS = 60 * 1000;

const COMMENT_CHANCE: Record<ConcordanceRating, number> = {
  [ConcordanceRating.Matches]: 0,
  [ConcordanceRating.Partial]: 0.4,
  [ConcordanceRating.DoesNotMatch]: 0.7
};

interface SampleSlot {
  doctorExternalId: string;
  patientId: string;
  startsAt: Date;
  position: number;
}

interface SampleRun {
  context: SeedContext;
  random: SeedRandom;
}

const minutesAfter = (at: Date, minutes: number) => new Date(at.getTime() + minutes * MINUTE_MS);

const drawOutcome = (random: SeedRandom) => {
  const roll = random.next();

  return SAMPLE_OUTCOME_THRESHOLDS.find(([, threshold]) => roll < threshold)![0];
};

const drawRating = (random: SeedRandom, doctorExternalId: string) => {
  const weights = SAMPLE_RATING_WEIGHTS[doctorExternalId]!;
  let roll = random.next();

  for (const [rating, weight] of weights) {
    if (roll < weight) return rating;

    roll -= weight;
  }

  return weights[weights.length - 1]![0];
};

const drawUrgency = (random: SeedRandom) => {
  const roll = random.next();

  if (roll < 0.06) return UrgencySource.Tree;

  return roll < 0.1 ? UrgencySource.Ai : null;
};

const recordUsage = (
  run: SampleRun,
  preConsultationId: string,
  source: AiUsageSource,
  at: Date,
  costRange: [number, number]
) =>
  run.context.transaction.insert(aiUsage).values({
    source,
    preConsultationId,
    model: CLAUDE_MODEL.id,
    inputTokens: run.random.integer(800, 2400),
    outputTokens: run.random.integer(150, 700),
    costUsd: run.random.between(...costRange).toFixed(6),
    createdAt: at
  });

const preConsultationValues = (run: SampleRun, outcome: SampleOutcome, startsAt: Date) => {
  const decidedAt = minutesAfter(startsAt, -run.random.integer(6 * 60, 22 * 60));
  const accepted = {
    aiConsentAccepted: true,
    aiConsentDecidedAt: decidedAt,
    aiConsentTextVersion: CONSENT_TEXT_VERSION,
    startedAt: decidedAt
  };

  if (outcome === SampleOutcome.Cancelled || outcome === SampleOutcome.NotStarted) {
    return { status: PreConsultationStatus.NotStarted };
  }

  if (outcome === SampleOutcome.Rejected) {
    return {
      status: PreConsultationStatus.Rejected,
      aiConsentAccepted: false,
      aiConsentDecidedAt: decidedAt,
      aiConsentTextVersion: CONSENT_TEXT_VERSION
    };
  }

  const urgency = drawUrgency(run.random);
  const urgent = urgency ? { isUrgent: true, urgencySource: urgency } : {};

  if (outcome === SampleOutcome.Abandoned) {
    return { ...accepted, ...urgent, status: PreConsultationStatus.InProgress };
  }

  return {
    ...accepted,
    ...urgent,
    status: PreConsultationStatus.Completed,
    completedAt: minutesAfter(decidedAt, run.random.integer(6, 25))
  };
};

const insertSummary = async (
  run: SampleRun,
  preConsultationId: string,
  outcome: SampleOutcome,
  completedAt: Date
) => {
  if (outcome === SampleOutcome.CompletedWithoutSummary) {
    await run.context.transaction.insert(preConsultationSummaries).values({
      preConsultationId,
      status: PreConsultationSummaryStatus.NotGenerated,
      createdAt: completedAt,
      updatedAt: completedAt
    });

    for (let attempt = 0; attempt < 3; attempt += 1) {
      await recordUsage(
        run,
        preConsultationId,
        AiUsageSource.ClinicalSummary,
        completedAt,
        [0.006, 0.012]
      );
    }

    return;
  }

  const confirmedAt = minutesAfter(completedAt, run.random.integer(2, 6));
  const [summary] = await run.context.transaction
    .insert(preConsultationSummaries)
    .values({
      preConsultationId,
      status: PreConsultationSummaryStatus.Ready,
      confirmedByPatientAt: confirmedAt,
      createdAt: completedAt,
      updatedAt: confirmedAt
    })
    .returning({ id: preConsultationSummaries.id });

  await run.context.transaction.insert(preConsultationSummaryVersions).values({
    summaryId: summary!.id,
    number: 1,
    ...COMPLETED_SUMMARY,
    includesHceHistory: true,
    createdAt: completedAt
  });
  await recordUsage(
    run,
    preConsultationId,
    AiUsageSource.ClinicalSummary,
    completedAt,
    [0.008, 0.015]
  );

  if (run.random.chance(0.12)) {
    await recordUsage(
      run,
      preConsultationId,
      AiUsageSource.SummaryRegeneration,
      confirmedAt,
      [0.008, 0.015]
    );
  }
};

const insertChestXray = async (
  run: SampleRun,
  slot: SampleSlot,
  preConsultationId: string,
  diagnosisId: string,
  sealedAt: Date
) => {
  const isCompleted = run.random.chance(0.92);
  const interpretationId = await insertSeedStudy(
    run.context,
    preConsultationId,
    isCompleted ? AiImageInterpretationStatus.Completed : AiImageInterpretationStatus.Failed,
    minutesAfter(slot.startsAt, -24 * 60)
  );

  if (!isCompleted) return;

  await run.context.transaction.insert(doctorAiComparisons).values({
    diagnosisId,
    aiImageInterpretationId: interpretationId,
    status: DoctorAiComparisonStatus.Ready,
    content: SEED_COMPARISON_CONTENT,
    createdAt: sealedAt,
    updatedAt: sealedAt
  });
  await recordUsage(
    run,
    preConsultationId,
    AiUsageSource.DoctorAiComparison,
    sealedAt,
    [0.006, 0.012]
  );

  if (!run.random.chance(0.88)) return;

  const rating = drawRating(run.random, slot.doctorExternalId);
  const wantsComment = COMMENT_CHANCE[rating];

  await run.context.transaction.insert(concordanceEvaluations).values({
    diagnosisId,
    aiImageInterpretationId: interpretationId,
    rating,
    comment: run.random.chance(wantsComment) ? run.random.pick(SAMPLE_EVALUATION_COMMENTS) : null,
    createdAt: minutesAfter(sealedAt, run.random.integer(2, 10))
  });
};

const insertAttention = async (
  run: SampleRun,
  slot: SampleSlot,
  appointmentId: string,
  preConsultationId: string,
  outcome: SampleOutcome
) => {
  const isComplete =
    outcome === SampleOutcome.Completed || outcome === SampleOutcome.CompletedWithoutSummary;
  const attentionStartedAt = minutesAfter(slot.startsAt, run.random.integer(0, 12));
  const attentionEndedAt = minutesAfter(
    attentionStartedAt,
    isComplete ? run.random.integer(10, 18) : run.random.integer(15, 26)
  );
  const opensBefore = run.random.chance(isComplete ? 0.82 : 0.5);
  const recordFirstOpenedAt = opensBefore
    ? minutesAfter(slot.startsAt, -run.random.integer(5, 40))
    : minutesAfter(attentionEndedAt, run.random.integer(1, 30));

  await run.context.transaction
    .update(appointments)
    .set({
      status: AppointmentStatus.Attended,
      attentionStartedAt,
      attentionEndedAt,
      recordFirstOpenedAt
    })
    .where(eq(appointments.id, appointmentId));

  const [diagnosis] = await run.context.transaction
    .insert(diagnoses)
    .values({
      appointmentId,
      doctorId: run.context.doctorIds[slot.doctorExternalId]!,
      icd10Code: run.random.pick(SAMPLE_DIAGNOSIS_CODES),
      status: DiagnosisStatus.Sealed,
      sealedAt: attentionEndedAt,
      createdAt: attentionStartedAt,
      updatedAt: attentionEndedAt
    })
    .returning({ id: diagnoses.id });

  if (isComplete && run.random.chance(0.45)) {
    await insertChestXray(run, slot, preConsultationId, diagnosis!.id, attentionEndedAt);
  }
};

const insertSlot = async (run: SampleRun, slot: SampleSlot) => {
  const outcome = drawOutcome(run.random);
  const isCancelled = outcome === SampleOutcome.Cancelled;
  const [appointment] = await run.context.transaction
    .insert(appointments)
    .values({
      externalId: `ejemplo-${slot.doctorExternalId}-${String(slot.position).padStart(3, '0')}`,
      patientId: slot.patientId,
      doctorId: run.context.doctorIds[slot.doctorExternalId]!,
      specialtyId: run.context.specialtyId,
      startsAt: slot.startsAt,
      status: isCancelled ? AppointmentStatus.Cancelled : AppointmentStatus.Scheduled,
      externalUpdatedAt: slot.startsAt
    })
    .returning({ id: appointments.id });
  const values = preConsultationValues(run, outcome, slot.startsAt);
  const [preConsultation] = await run.context.transaction
    .insert(preConsultations)
    .values({ appointmentId: appointment!.id, questionTreeId: run.context.treeId, ...values })
    .returning({ id: preConsultations.id });

  if ('startedAt' in values && values.startedAt) {
    for (let question = run.random.integer(0, 2); question > 0; question -= 1) {
      await recordUsage(
        run,
        preConsultation!.id,
        AiUsageSource.FollowUpQuestion,
        values.startedAt,
        [0.0015, 0.004]
      );
    }
  }

  if ('completedAt' in values && values.completedAt) {
    await insertSummary(run, preConsultation!.id, outcome, values.completedAt);
  }

  if (!isCancelled && run.random.chance(0.92)) {
    await insertAttention(run, slot, appointment!.id, preConsultation!.id, outcome);
  }
};

const slotStart = (now: Date, daysAgo: number, hour: number) => {
  const day = new Date(now.getTime() - daysAgo * DAY_MS);
  day.setUTCHours(hour, 0, 0, 0);

  return day;
};

export const seedSampleHistory = async (context: SeedContext, seed: number) => {
  const run: SampleRun = { context, random: createSeedRandom(seed) };
  const patientIds: string[] = [];

  for (const patient of SAMPLE_PATIENTS) {
    patientIds.push(await insertPatientRow(context, { ...patient }));
  }

  for (const [doctorIndex, doctor] of DOCTORS.entries()) {
    let position = 0;

    for (
      let daysAgo = SAMPLE_HISTORY_LAST_DAY_AGO;
      daysAgo >= SAMPLE_HISTORY_FIRST_DAY_AGO;
      daysAgo -= SAMPLE_HISTORY_DAY_STEP
    ) {
      for (const hour of SAMPLE_HISTORY_SLOT_HOURS) {
        position += 1;
        await insertSlot(run, {
          doctorExternalId: doctor.externalId,
          patientId: patientIds[(doctorIndex * 10 + run.random.integer(0, 9)) % patientIds.length]!,
          startsAt: slotStart(context.now, daysAgo, hour),
          position
        });
      }
    }
  }

  await context.transaction.insert(sampleDataSets).values({ seed });
};

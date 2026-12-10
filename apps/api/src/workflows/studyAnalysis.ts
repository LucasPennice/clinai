import { setTimeout as sleep } from 'node:timers/promises';
import { AiImageInterpretationStatus, type AttachedStudy } from '@clinai/domain';
import { tryCatch } from '@clinai/utils';
import { runInTransaction } from '@backend/infra/db.ts';
import { enqueue, QueueName } from '@backend/infra/queue.ts';
import { interpretStudyImage, type StudyImageInput } from '@backend/infra/medgemma.ts';
import { type AuditAction, auditService } from '@backend/modules/audit/index.ts';
import { doctorAiComparisonService } from '@backend/modules/doctorAiComparison/index.ts';
import { studyService } from '@backend/modules/study/index.ts';

const INTERPRETATION_ATTEMPTS = 3;

const INTERPRETATION_RETRY_BASE_DELAY_MS = 2_000;

const AUDIT_ACTION_BY_STATUS: Record<AiImageInterpretationStatus, AuditAction | null> = {
  [AiImageInterpretationStatus.Pending]: null,
  [AiImageInterpretationStatus.Completed]: 'study_analysis_completed',
  [AiImageInterpretationStatus.Unsupported]: 'study_analysis_unsupported',
  [AiImageInterpretationStatus.Failed]: 'study_analysis_failed'
};

const interpretWithAttempts = async (studyId: AttachedStudy['id'], input: StudyImageInput) => {
  for (let attempt = 1; attempt <= INTERPRETATION_ATTEMPTS; attempt += 1) {
    const [interpretation, error] = await tryCatch(interpretStudyImage(input));

    if (!error) return interpretation;

    console.error(`Image interpretation attempt ${attempt} failed for study ${studyId}`, error);

    if (attempt < INTERPRETATION_ATTEMPTS) {
      await sleep(INTERPRETATION_RETRY_BASE_DELAY_MS * attempt);
    }
  }

  return null;
};

export const runStudyImageAnalysis = async (studyId: AttachedStudy['id']) => {
  const study = await studyService.findPendingAnalysis(studyId);

  if (!study) return;

  const content = await studyService.readContent(study.storageKey);
  const interpretation = content
    ? await interpretWithAttempts(study.id, {
        studyType: study.type,
        mediaType: study.mimeType,
        data: content
      })
    : null;
  const { recorded, comparisonIds } = await runInTransaction(async (transaction) => {
    const analysis = await studyService.recordAnalysis(study.id, interpretation, transaction);
    const isCompleted = analysis?.status === AiImageInterpretationStatus.Completed;

    return {
      recorded: analysis,
      comparisonIds: isCompleted
        ? await doctorAiComparisonService.createForInterpretation(study.id, transaction)
        : []
    };
  });

  for (const comparisonId of comparisonIds) {
    await enqueue(
      QueueName.DoctorAiComparison,
      { comparisonId },
      `${QueueName.DoctorAiComparison}-${comparisonId}`
    );
  }

  const action = recorded?.isDiscarded
    ? 'study_analysis_discarded'
    : recorded && AUDIT_ACTION_BY_STATUS[recorded.status];

  if (!action) return;

  await auditService.record({
    userId: null,
    entityType: 'attached_study',
    entityId: study.id,
    action,
    ipAddress: null,
    device: null
  });
};

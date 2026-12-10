import type { UploadStudyFields } from '@clinai/api';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AppErrorCode,
  type AttachedStudy,
  type AttachedStudyForPatientDto,
  type PreConsultation,
  UserRole
} from '@clinai/domain';
import { tryCatchSync } from '@clinai/utils';
import { runInTransaction } from '@backend/infra/db.ts';
import type { Actor } from '@backend/infra/identity/types.ts';
import { enqueue, QueueName } from '@backend/infra/queue.ts';
import { type AuditAction, auditService } from '@backend/modules/audit/index.ts';
import {
  preConsultationChecker,
  preConsultationService
} from '@backend/modules/preConsultation/index.ts';
import { appointmentChecker } from '@backend/modules/appointment/index.ts';
import { studyChecker, studyService } from '@backend/modules/study/index.ts';

const recordAudit = (
  actor: Actor,
  entity: { type: 'pre_consultation' | 'attached_study'; id: string },
  action: AuditAction
) =>
  auditService.record({
    userId: actor.user.id,
    entityType: entity.type,
    entityId: entity.id,
    action,
    ...actor.origin
  });

const loadOwnPreConsultationOrThrow = async (
  actor: Actor,
  preConsultationId: PreConsultation['id']
) => {
  const deniedEntity = { type: 'pre_consultation' as const, id: preConsultationId };
  const patientId = actor.user.role === UserRole.Patient ? actor.patientId : null;

  if (!patientId) {
    await recordAudit(actor, deniedEntity, 'study_denied');
    throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);
  }

  const target = preConsultationChecker.checkFoundOrThrow(
    await preConsultationService.findConversationTarget(preConsultationId)
  );
  const [, denied] = tryCatchSync(() =>
    preConsultationChecker.checkPatientOwnsOrThrow(patientId, target)
  );

  if (denied) {
    await recordAudit(actor, deniedEntity, 'study_denied');
    throw denied;
  }

  return target;
};

type StudyContentTarget = NonNullable<Awaited<ReturnType<typeof studyService.findContentTarget>>>;

const checkActorCanViewOrThrow = (actor: Actor, study: StudyContentTarget) => {
  if (actor.user.role === UserRole.Doctor && actor.doctorId) {
    appointmentChecker.checkDoctorOwnsAppointmentOrThrow(actor.doctorId, study);
    return;
  }

  if (actor.user.role === UserRole.Patient && actor.patientId) {
    appointmentChecker.checkPatientOwnsAppointmentOrThrow(actor.patientId, study);
    return;
  }

  throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);
};

export const openStudyContent = async (actor: Actor, studyId: AttachedStudy['id']) => {
  const study = studyChecker.checkFoundOrThrow(await studyService.findContentTarget(studyId));
  const studyEntity = { type: 'attached_study' as const, id: studyId };
  const [, denied] = tryCatchSync(() => checkActorCanViewOrThrow(actor, study));

  if (denied) {
    await recordAudit(actor, studyEntity, 'study_denied');
    throw denied;
  }

  studyChecker.checkNotRemovedOrThrow(study);

  const content = await studyService.openContent(study.storageKey);

  await recordAudit(actor, studyEntity, 'study_content_read');

  return { contentType: study.mimeType, contentLength: study.sizeBytes, content };
};

const loadEditablePreConsultationOrThrow = async (
  actor: Actor,
  preConsultationId: PreConsultation['id']
) => {
  const target = await loadOwnPreConsultationOrThrow(actor, preConsultationId);

  preConsultationChecker.checkOpenOrThrow(target);
  preConsultationChecker.checkConversationStartedOrThrow(target);
};

export const listStudies = async (
  actor: Actor,
  preConsultationId: PreConsultation['id']
): Promise<AttachedStudyForPatientDto[]> => {
  await loadOwnPreConsultationOrThrow(actor, preConsultationId);

  const studies = await studyService.listActive(preConsultationId);

  await recordAudit(actor, { type: 'pre_consultation', id: preConsultationId }, 'studies_read');

  return studies;
};

export const uploadStudy = async (
  actor: Actor,
  preConsultationId: PreConsultation['id'],
  fields: UploadStudyFields,
  content: Buffer
) => {
  await loadEditablePreConsultationOrThrow(actor, preConsultationId);

  const { study, isNew, needsAnalysis } = await runInTransaction((transaction) =>
    studyService.attach({ ...fields, preConsultationId, content }, transaction)
  );

  if (needsAnalysis) {
    await enqueue(
      QueueName.StudyImageAnalysis,
      { attachedStudyId: study.id },
      `${QueueName.StudyImageAnalysis}-${study.id}`
    );
  }

  if (isNew) await recordAudit(actor, { type: 'attached_study', id: study.id }, 'study_uploaded');

  return { study, isNew };
};

export const removeStudy = async (
  actor: Actor,
  preConsultationId: PreConsultation['id'],
  studyId: AttachedStudy['id']
) => {
  await loadEditablePreConsultationOrThrow(actor, preConsultationId);

  const { isNewRemoval } = await runInTransaction((transaction) =>
    studyService.remove(preConsultationId, studyId, transaction)
  );

  if (isNewRemoval) {
    await recordAudit(actor, { type: 'attached_study', id: studyId }, 'study_removed');
  }
};

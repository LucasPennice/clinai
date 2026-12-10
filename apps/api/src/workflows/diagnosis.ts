import { BaseError, type SaveDiagnosisDraftRequest } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AppErrorCode,
  type Appointment,
  type AppointmentDiagnosisDto,
  type StudyFindingDto,
  UserRole
} from '@clinai/domain';
import { tryCatchSync } from '@clinai/utils';
import { now } from '@backend/infra/clock.ts';
import { runInTransaction } from '@backend/infra/db.ts';
import { enqueue, QueueName } from '@backend/infra/queue.ts';
import type { Actor } from '@backend/infra/identity/types.ts';
import {
  appointmentChecker,
  appointmentService,
  type RecordTarget
} from '@backend/modules/appointment/index.ts';
import { type AuditAction, auditService } from '@backend/modules/audit/index.ts';
import {
  diagnosisChecker,
  diagnosisService,
  type StoredDiagnosis
} from '@backend/modules/diagnosis/index.ts';
import { doctorAiComparisonService } from '@backend/modules/doctorAiComparison/index.ts';
import { icd10Checker, icd10Service } from '@backend/modules/icd10/index.ts';
import { studyChecker, studyService } from '@backend/modules/study/index.ts';
import { toClinicDate } from '@backend/utils/clinicTime/toClinicDate.ts';

const recordAudit = (actor: Actor, appointmentId: Appointment['id'], action: AuditAction) =>
  auditService.record({
    userId: actor.user.id,
    entityType: 'appointment',
    entityId: appointmentId,
    action,
    ...actor.origin
  });

const enqueueComparisons = async (comparisonIds: string[]) => {
  for (const comparisonId of comparisonIds) {
    await enqueue(
      QueueName.DoctorAiComparison,
      { comparisonId },
      `${QueueName.DoctorAiComparison}-${comparisonId}`
    );
  }
};

const doctorIdOrThrow = (actor: Actor) => {
  const doctorId = actor.user.role === UserRole.Doctor ? actor.doctorId : null;

  if (!doctorId) throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);

  return doctorId;
};

const loadOwnTargetOrThrow = async (actor: Actor, appointmentId: Appointment['id']) => {
  const target = appointmentChecker.checkFoundOrThrow(
    await appointmentService.findRecordTarget(appointmentId)
  );
  const [doctorId, denied] = tryCatchSync(() => {
    const ownDoctorId = doctorIdOrThrow(actor);

    appointmentChecker.checkDoctorOwnsAppointmentOrThrow(ownDoctorId, target);

    return ownDoctorId;
  });

  if (denied) {
    await recordAudit(actor, appointmentId, 'diagnosis_denied');
    throw denied;
  }

  return { target, doctorId };
};

const checkAppointmentDayReachedOrThrow = (target: RecordTarget) =>
  diagnosisChecker.checkAppointmentDayReachedOrThrow(
    toClinicDate(target.startsAt),
    toClinicDate(now())
  );

const checkFindingStudiesOrThrow = async (target: RecordTarget, findings: StudyFindingDto[]) => {
  const studies = await Promise.all(
    findings.map((finding) => studyService.findContentTarget(finding.attachedStudyId))
  );

  studies.forEach((study) =>
    studyChecker.checkNotRemovedOrThrow(
      studyChecker.checkFoundInOrThrow(study, target.preConsultationId)
    )
  );
};

const toDto = async (
  appointmentId: Appointment['id'],
  stored: StoredDiagnosis | null
): Promise<AppointmentDiagnosisDto> => {
  if (!stored) return { appointmentId, diagnosis: null };

  const icd10Code = icd10Checker.checkFoundOrThrow(await icd10Service.findByCode(stored.icd10Code));

  return {
    appointmentId,
    diagnosis: {
      icd10Code,
      note: stored.note,
      status: stored.status,
      sealedAt: stored.sealedAt?.toISOString() ?? null,
      findings: stored.findings
    }
  };
};

export const getAppointmentDiagnosis = async (
  actor: Actor,
  appointmentId: Appointment['id']
): Promise<AppointmentDiagnosisDto> => {
  await loadOwnTargetOrThrow(actor, appointmentId);

  const diagnosis = await toDto(
    appointmentId,
    await diagnosisService.findByAppointment(appointmentId)
  );

  await recordAudit(actor, appointmentId, 'diagnosis_read');

  return diagnosis;
};

export const saveDiagnosisDraft = async (
  actor: Actor,
  appointmentId: Appointment['id'],
  draft: SaveDiagnosisDraftRequest
): Promise<AppointmentDiagnosisDto> => {
  const { target, doctorId } = await loadOwnTargetOrThrow(actor, appointmentId);

  icd10Checker.checkFoundOrThrow(await icd10Service.findByCode(draft.icd10Code));
  await checkFindingStudiesOrThrow(target, draft.findings);
  checkAppointmentDayReachedOrThrow(target);

  await runInTransaction(async (transaction) => {
    diagnosisChecker.checkNotSealedOrThrow(
      await diagnosisService.lockByAppointment(appointmentId, transaction)
    );
    await diagnosisService.saveDraft({ appointmentId, doctorId, ...draft }, transaction);
  });

  await recordAudit(actor, appointmentId, 'diagnosis_draft_saved');

  return toDto(appointmentId, await diagnosisService.findByAppointment(appointmentId));
};

export const sealDiagnosis = async (
  actor: Actor,
  appointmentId: Appointment['id']
): Promise<AppointmentDiagnosisDto> => {
  const { target } = await loadOwnTargetOrThrow(actor, appointmentId);

  checkAppointmentDayReachedOrThrow(target);

  const comparisonIds = await runInTransaction(async (transaction) => {
    const locked = diagnosisChecker.checkFoundOrThrow(
      await diagnosisService.lockByAppointment(appointmentId, transaction)
    );

    diagnosisChecker.checkNotSealedOrThrow(locked);
    await diagnosisService.seal(locked.id, transaction);

    return doctorAiComparisonService.createForSealedDiagnosis(locked.id, transaction);
  });

  await enqueueComparisons(comparisonIds);
  await recordAudit(actor, appointmentId, 'diagnosis_sealed');

  return toDto(appointmentId, await diagnosisService.findByAppointment(appointmentId));
};

import { BaseError, type RecordConcordanceEvaluationRequest } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AppErrorCode,
  type Appointment,
  type AppointmentAiAnalysisDto,
  type AttachedStudy,
  type ConcordanceEvaluationDto,
  UserRole
} from '@clinai/domain';
import { tryCatchSync } from '@clinai/utils';
import { runInTransaction } from '@backend/infra/db.ts';
import type { Actor } from '@backend/infra/identity/types.ts';
import { appointmentChecker, appointmentService } from '@backend/modules/appointment/index.ts';
import { type AuditAction, auditService } from '@backend/modules/audit/index.ts';
import { concordanceChecker, concordanceService } from '@backend/modules/concordance/index.ts';
import { diagnosisService } from '@backend/modules/diagnosis/index.ts';
import { icd10Checker, icd10Service } from '@backend/modules/icd10/index.ts';
import { studyChecker, studyService } from '@backend/modules/study/index.ts';

const recordAudit = (actor: Actor, appointmentId: Appointment['id'], action: AuditAction) =>
  auditService.record({
    userId: actor.user.id,
    entityType: 'appointment',
    entityId: appointmentId,
    action,
    ...actor.origin
  });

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
    await recordAudit(actor, appointmentId, 'ai_analysis_denied');
    throw denied;
  }

  return { target, doctorId };
};

const loadSealedDiagnosisOrThrow = async (appointmentId: Appointment['id']) =>
  concordanceChecker.checkSealedOrThrow(await diagnosisService.findByAppointment(appointmentId));

export const getAppointmentAiAnalysis = async (
  actor: Actor,
  appointmentId: Appointment['id']
): Promise<AppointmentAiAnalysisDto> => {
  const { target, doctorId } = await loadOwnTargetOrThrow(actor, appointmentId);
  const diagnosis = await loadSealedDiagnosisOrThrow(appointmentId);
  const icd10Code = icd10Checker.checkFoundOrThrow(
    await icd10Service.findByCode(diagnosis.icd10Code)
  );
  const studies = await concordanceService.listStudyAnalyses(target.preConsultationId);
  const lowConcordanceNotice = await concordanceService.findLowConcordanceNotice(doctorId);

  await recordAudit(actor, appointmentId, 'ai_analysis_read');

  return {
    appointmentId,
    diagnosis: {
      icd10Code,
      note: diagnosis.note,
      status: diagnosis.status,
      sealedAt: diagnosis.sealedAt?.toISOString() ?? null,
      findings: diagnosis.findings
    },
    studies,
    lowConcordanceNotice
  };
};

export const recordConcordanceEvaluation = async (
  actor: Actor,
  appointmentId: Appointment['id'],
  attachedStudyId: AttachedStudy['id'],
  evaluation: RecordConcordanceEvaluationRequest
): Promise<ConcordanceEvaluationDto> => {
  const { target } = await loadOwnTargetOrThrow(actor, appointmentId);
  const diagnosis = await loadSealedDiagnosisOrThrow(appointmentId);

  studyChecker.checkNotRemovedOrThrow(
    studyChecker.checkFoundInOrThrow(
      await studyService.findContentTarget(attachedStudyId),
      target.preConsultationId
    )
  );

  const recorded = await runInTransaction(async (transaction) => {
    const interpretation = concordanceChecker.checkEvaluableOrThrow(
      await concordanceService.lockInterpretation(attachedStudyId, transaction)
    );

    return concordanceChecker.checkNotEvaluatedOrThrow(
      await concordanceService.recordEvaluation(
        {
          diagnosisId: diagnosis.id,
          aiImageInterpretationId: interpretation.id,
          rating: evaluation.rating,
          comment: evaluation.comment
        },
        transaction
      )
    );
  });

  await recordAudit(actor, appointmentId, 'concordance_evaluated');

  return {
    rating: recorded.rating,
    comment: recorded.comment,
    evaluatedAt: recorded.createdAt.toISOString()
  };
};

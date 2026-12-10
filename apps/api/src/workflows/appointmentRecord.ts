import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AnamnesisMessageSender,
  AppErrorCode,
  type Appointment,
  type AttachedStudyForDoctorDto,
  type DoctorAppointmentRecordDto,
  type DoctorConversationDto,
  type DoctorHceHistoryDto,
  DoctorPreConsultationStatus,
  type HceHistory,
  HceHistoryAvailability,
  UserRole
} from '@clinai/domain';
import { tryCatch, tryCatchSync } from '@clinai/utils';
import { now } from '@backend/infra/clock.ts';
import { fetchHceHistory } from '@backend/infra/hce.ts';
import type { Actor } from '@backend/infra/identity/types.ts';
import {
  appointmentChecker,
  appointmentService,
  type RecordTarget
} from '@backend/modules/appointment/index.ts';
import { anamnesisService } from '@backend/modules/anamnesis/index.ts';
import { type AuditAction, auditService } from '@backend/modules/audit/index.ts';
import { studyService } from '@backend/modules/study/index.ts';
import { summaryService } from '@backend/modules/summary/index.ts';

type DoctorSummaryView = Awaited<ReturnType<typeof summaryService.findDoctorView>>;

const recordAudit = (
  actor: Actor,
  appointmentId: Appointment['id'],
  action: AuditAction,
  details?: Record<string, unknown>
) =>
  auditService.record({
    userId: actor.user.id,
    entityType: 'appointment',
    entityId: appointmentId,
    action,
    details,
    ...actor.origin
  });

const checkActorIsDoctorOfOrThrow = (actor: Actor, target: RecordTarget) => {
  const doctorId = actor.user.role === UserRole.Doctor ? actor.doctorId : null;

  if (!doctorId) throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);

  appointmentChecker.checkDoctorOwnsAppointmentOrThrow(doctorId, target);
};

const loadOwnTargetOrThrow = async (
  actor: Actor,
  appointmentId: Appointment['id'],
  deniedAction: AuditAction
) => {
  const target = appointmentChecker.checkFoundOrThrow(
    await appointmentService.findRecordTarget(appointmentId)
  );
  const [, denied] = tryCatchSync(() => checkActorIsDoctorOfOrThrow(actor, target));

  if (denied) {
    await recordAudit(actor, appointmentId, deniedAction);
    throw denied;
  }

  return target;
};

const sharedPreConsultationId = (target: RecordTarget) =>
  target.doctorStatus === DoctorPreConsultationStatus.NoPreConsultation
    ? null
    : target.preConsultationId;

const secondsBetween = (from: Date | null, to: Date | null) =>
  from && to ? Math.round((to.getTime() - from.getTime()) / 1000) : null;

const toRecord = (
  target: RecordTarget,
  summary: DoctorSummaryView,
  attachedStudies: AttachedStudyForDoctorDto[],
  firstOpenedAt: Date
): DoctorAppointmentRecordDto => ({
  appointmentId: target.appointmentId,
  startsAt: target.startsAt.toISOString(),
  appointmentStatus: target.status,
  patient: {
    fullName: `${target.patientFirstName} ${target.patientLastName}`,
    age: target.patientAge,
    sex: target.patientSex
  },
  preConsultationStatus: target.doctorStatus,
  isUrgent: target.isUrgent ?? false,
  urgencySource: target.isUrgent ? target.urgencySource : null,
  consentedAt: target.aiConsentDecidedAt?.toISOString() ?? null,
  confirmedAt: summary?.confirmedByPatientAt?.toISOString() ?? null,
  secondsFromConsentToConfirmation: secondsBetween(
    target.aiConsentDecidedAt,
    summary?.confirmedByPatientAt ?? null
  ),
  summaryStatus: summary?.status ?? null,
  summary: summary?.version
    ? {
        versionNumber: summary.version.number,
        content: summary.version.doctorContent,
        includesHceHistory: summary.version.includesHceHistory
      }
    : null,
  corrections: (summary?.corrections ?? []).map((correction) => ({
    id: correction.id,
    section: correction.section,
    text: correction.text,
    isIncorporated: correction.incorporatedInVersion !== null
  })),
  attachedStudies,
  firstOpenedAt: firstOpenedAt.toISOString()
});

export const getAppointmentRecord = async (
  actor: Actor,
  appointmentId: Appointment['id']
): Promise<DoctorAppointmentRecordDto> => {
  const target = await loadOwnTargetOrThrow(actor, appointmentId, 'appointment_record_denied');
  const preConsultationId = sharedPreConsultationId(target);
  const [summary, attachedStudies, opening] = await Promise.all([
    preConsultationId ? summaryService.findDoctorView(preConsultationId) : null,
    preConsultationId ? studyService.listActive(preConsultationId) : [],
    appointmentService.markRecordOpened(appointmentId)
  ]);

  await recordAudit(actor, appointmentId, 'appointment_record_read', {
    isFirstOpening: opening.isFirstOpening,
    preConsultationStatus: target.doctorStatus
  });

  return toRecord(target, summary, attachedStudies, opening.firstOpenedAt);
};

export const getAppointmentConversation = async (
  actor: Actor,
  appointmentId: Appointment['id']
): Promise<DoctorConversationDto> => {
  const target = await loadOwnTargetOrThrow(
    actor,
    appointmentId,
    'appointment_conversation_denied'
  );
  const preConsultationId = sharedPreConsultationId(target);
  const messages = preConsultationId
    ? await anamnesisService.listTranscript(preConsultationId)
    : [];

  await recordAudit(actor, appointmentId, 'appointment_conversation_read');

  return {
    appointmentId,
    preConsultationStatus: target.doctorStatus,
    messages: messages.map((message) => ({
      id: message.id,
      order: message.order,
      sender: message.sender,
      kind: message.kind,
      text: message.text,
      isAiGenerated: message.sender === AnamnesisMessageSender.Ai,
      alarmSource: message.alarmSource,
      sentAt: message.createdAt.toISOString()
    }))
  };
};

const isServiceUnavailable = (error: Error) =>
  error instanceof BaseError && error.code === AppErrorCode.SERVICE_UNAVAILABLE;

const consultHceHistory = async (
  hceId: string | null
): Promise<{ availability: HceHistoryAvailability; history: HceHistory | null }> => {
  if (!hceId) return { availability: HceHistoryAvailability.NotFound, history: null };

  const [history, error] = await tryCatch(fetchHceHistory(hceId));

  if (error) {
    if (!isServiceUnavailable(error)) throw error;

    return { availability: HceHistoryAvailability.Unavailable, history: null };
  }

  return history
    ? { availability: HceHistoryAvailability.Available, history }
    : { availability: HceHistoryAvailability.NotFound, history: null };
};

export const getAppointmentHceHistory = async (
  actor: Actor,
  appointmentId: Appointment['id']
): Promise<DoctorHceHistoryDto> => {
  const target = await loadOwnTargetOrThrow(actor, appointmentId, 'appointment_hce_history_denied');
  const consultedAt = now();
  const { availability, history } = await consultHceHistory(target.patientHceId);

  await recordAudit(actor, appointmentId, 'appointment_hce_history_read', { availability });

  return { appointmentId, availability, history, consultedAt: consultedAt.toISOString() };
};

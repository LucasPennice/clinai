import { type AgendaQuery, BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AppErrorCode,
  type Appointment,
  type AppointmentDetailDto,
  type DoctorAgendaDto,
  type PreConsultation,
  UserRole
} from '@clinai/domain';
import { tryCatchSync } from '@clinai/utils';
import { now } from '@backend/infra/clock.ts';
import type { Actor } from '@backend/infra/identity/types.ts';
import { appointmentChecker, appointmentService } from '@backend/modules/appointment/index.ts';
import { anamnesisService } from '@backend/modules/anamnesis/index.ts';
import { auditService } from '@backend/modules/audit/index.ts';
import { studyService } from '@backend/modules/study/index.ts';
import { summaryService } from '@backend/modules/summary/index.ts';
import { clinicDayRange } from '@backend/utils/clinicTime/clinicDayRange.ts';
import { toClinicDate } from '@backend/utils/clinicTime/toClinicDate.ts';

const checkActorCanReadOrThrow = (actor: Actor, appointment: Appointment) => {
  if (actor.user.role === UserRole.Doctor && actor.doctorId) {
    appointmentChecker.checkDoctorOwnsAppointmentOrThrow(actor.doctorId, appointment);
    return;
  }

  if (actor.user.role === UserRole.Patient && actor.patientId) {
    appointmentChecker.checkPatientOwnsAppointmentOrThrow(actor.patientId, appointment);
    return;
  }

  throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);
};

export const getAppointment = async (
  actor: Actor,
  appointmentId: Appointment['id']
): Promise<AppointmentDetailDto> => {
  const detail = appointmentChecker.checkFoundOrThrow(
    await appointmentService.findDetailById(appointmentId)
  );
  const audit = {
    userId: actor.user.id,
    entityType: 'appointment',
    entityId: appointmentId,
    ...actor.origin
  };

  const [, denied] = tryCatchSync(() => checkActorCanReadOrThrow(actor, detail.appointment));

  if (denied) {
    await auditService.record({ ...audit, action: 'appointment_read_denied' });
    throw denied;
  }

  await auditService.record({ ...audit, action: 'appointment_read' });

  return detail;
};

const loadAgendaDetails = async (preConsultationIds: PreConsultation['id'][]) => {
  const [reasonsForVisit, initialAnswers, studyTypes] = await Promise.all([
    summaryService.findCurrentReasonsForVisit(preConsultationIds),
    anamnesisService.findInitialAnswers(preConsultationIds),
    studyService.findActiveTypes(preConsultationIds)
  ]);

  return { reasonsForVisit, initialAnswers, studyTypes };
};

export const getMyAgenda = async (actor: Actor, query: AgendaQuery): Promise<DoctorAgendaDto> => {
  const audit = {
    userId: actor.user.id,
    entityType: 'appointment',
    entityId: null,
    ...actor.origin
  };

  if (actor.user.role !== UserRole.Doctor || !actor.doctorId) {
    await auditService.record({ ...audit, action: 'appointment_list_denied' });
    throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);
  }

  const today = toClinicDate(now());
  const date = query.date ?? today;
  const rows = await appointmentService.listAgendaRows(actor.doctorId, clinicDayRange(date));
  const preConsultationIds = rows.flatMap((row) =>
    row.preConsultationId ? [row.preConsultationId] : []
  );
  const details = await loadAgendaDetails(preConsultationIds);
  const appointments = appointmentService.buildAgenda(rows, details, {
    filter: query.filter,
    today
  });

  await auditService.record({
    ...audit,
    action: 'appointment_list_read',
    details: {
      date,
      filter: query.filter,
      appointmentIds: appointments.map((appointment) => appointment.appointmentId)
    }
  });

  return { date, filter: query.filter, appointments };
};

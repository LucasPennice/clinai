import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AppErrorCode,
  type Appointment,
  type AppointmentDetailDto,
  UserRole
} from '@clinai/domain';
import { tryCatch, tryCatchSync } from '@clinai/utils';
import type { Actor } from '@backend/infra/identity/types.ts';
import { appointmentChecker, appointmentService } from '@backend/modules/appointment/index.ts';
import { auditService } from '@backend/modules/audit/index.ts';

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

const listOwnAppointments = async (actor: Actor) => {
  if (actor.user.role === UserRole.Doctor && actor.doctorId) {
    return appointmentService.listDetailsByOwner({ doctorId: actor.doctorId });
  }

  if (actor.user.role === UserRole.Patient && actor.patientId) {
    return appointmentService.listDetailsByOwner({ patientId: actor.patientId });
  }

  throw new BaseError(HttpStatus.Forbidden, AppErrorCode.FORBIDDEN);
};

export const listAppointments = async (actor: Actor): Promise<AppointmentDetailDto[]> => {
  const audit = { userId: actor.user.id, entityType: 'appointment', entityId: null, ...actor.origin };
  const [details, denied] = await tryCatch(listOwnAppointments(actor));

  if (denied) {
    await auditService.record({ ...audit, action: 'appointment_list_denied' });
    throw denied;
  }

  await auditService.record({ ...audit, action: 'appointment_list_read' });

  return details;
};

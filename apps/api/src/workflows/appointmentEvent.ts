import { readAppointmentsWebhookOrThrow } from '@backend/infra/appointmentsWebhook.ts';
import { now } from '@backend/infra/clock.ts';
import { runInTransaction } from '@backend/infra/db.ts';
import { enqueue, QueueName } from '@backend/infra/queue.ts';
import { appointmentService } from '@backend/modules/appointment/index.ts';
import {
  appointmentEventChecker,
  appointmentEventService
} from '@backend/modules/appointmentEvent/index.ts';
import { preConsultationService } from '@backend/modules/preConsultation/index.ts';

export const receiveAppointmentEvent = async (
  rawBody: Buffer,
  signatureHeader: string | undefined
) => {
  const event = readAppointmentsWebhookOrThrow(rawBody, signatureHeader);
  const { appointment } = event.data;

  const { isNew, stored } = await appointmentEventService.record({
    eventId: event.id,
    type: event.type,
    appointmentExternalId: appointment.externalId,
    patientHceId: appointment.patient.hceId,
    doctorExternalId: appointment.doctor.externalId,
    specialtySlug: appointment.doctor.specialty,
    startsAt: appointment.startsAt,
    externalStatus: appointment.status,
    attentionStartedAt: appointment.attentionStartedAt,
    attentionEndedAt: appointment.attentionEndedAt,
    externalUpdatedAt: appointment.updatedAt
  });

  if (appointmentEventChecker.isPending(stored)) {
    await enqueue(QueueName.AppointmentEvents, { eventId: stored.id }, stored.id);
  }

  return { duplicate: !isNew };
};

export const applyAppointmentEvent = async (id: string) => {
  const event = await appointmentEventService.findById(id);

  if (!appointmentEventChecker.isPending(event)) return;

  const owners = await appointmentService.findOwners(event);

  if (!owners) {
    await appointmentEventService.markProcessed(event.id, 'unknown_reference', now());
    return;
  }

  await runInTransaction(async (transaction) => {
    const appointmentId = await appointmentService.applyExternalState(
      owners,
      {
        externalId: event.appointmentExternalId,
        startsAt: event.startsAt,
        externalStatus: event.externalStatus,
        attentionStartedAt: event.attentionStartedAt,
        attentionEndedAt: event.attentionEndedAt,
        externalUpdatedAt: event.externalUpdatedAt
      },
      transaction
    );

    if (appointmentId) {
      await preConsultationService.createIfMissing(appointmentId, owners.specialtyId, transaction);
    }

    await appointmentEventService.markProcessed(
      event.id,
      appointmentId ? 'applied' : 'ignored',
      now(),
      transaction
    );
  });
};

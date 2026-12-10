import { randomUUID } from 'node:crypto';
import { env } from '../env.ts';
import type { ExternalAppointment } from './fixtures.ts';
import { signWebhook, WEBHOOK_EVENT_ID_HEADER, WEBHOOK_SIGNATURE_HEADER } from './signWebhook.ts';

export enum AppointmentEventType {
  Created = 'appointment.created',
  Rescheduled = 'appointment.rescheduled',
  Cancelled = 'appointment.cancelled',
  AttentionStarted = 'appointment.attention_started',
  Attended = 'appointment.attended'
}

const DELIVERY_TIMEOUT_MS = 5_000;

export const emitWebhook = async (props: {
  type: AppointmentEventType;
  appointment: ExternalAppointment;
  targetUrl?: string;
}) => {
  const url = props.targetUrl ?? env.APPOINTMENTS_WEBHOOK_URL;
  const now = new Date();
  const event = {
    id: `evt_${randomUUID()}`,
    type: props.type,
    occurredAt: now.toISOString(),
    data: { appointment: props.appointment }
  };
  const rawBody = JSON.stringify(event);
  const signature = signWebhook({
    secret: env.APPOINTMENTS_WEBHOOK_SECRET,
    timestamp: Math.floor(now.getTime() / 1000),
    rawBody
  });

  const delivery = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      [WEBHOOK_SIGNATURE_HEADER]: signature,
      [WEBHOOK_EVENT_ID_HEADER]: event.id
    },
    body: rawBody,
    signal: AbortSignal.timeout(DELIVERY_TIMEOUT_MS)
  }).then(
    (response) => ({ url, status: response.status, error: null }),
    (error: Error) => ({ url, status: null, error: error.message })
  );

  return { event, signature, delivery };
};

import { z } from 'zod';
import { AnthropicScenario } from '../anthropic/scenarios.ts';
import { AppointmentEventType, emitWebhook } from '../appointments/emitWebhook.ts';
import { ExternalAppointmentStatus, type ExternalAppointment } from '../appointments/fixtures.ts';
import { doctors, patients } from '../appointments/fixtures.ts';
import { parseJson, sendJson, type MockHandler, type MockRequest } from '../shared/http.ts';
import { resetState, state } from '../state.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

const hceToggleSchema = z.object({ down: z.boolean() });

const anthropicScenarioSchema = z.object({ scenario: z.enum(AnthropicScenario).nullable() });

const webhookSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal(AppointmentEventType.Created),
    appointmentId: z.string().optional(),
    patientHceId: z.string().optional(),
    doctorExternalId: z.string().optional(),
    startsAt: z.iso.datetime().optional(),
    targetUrl: z.url().optional()
  }),
  z.object({
    type: z.literal(AppointmentEventType.Rescheduled),
    appointmentId: z.string(),
    startsAt: z.iso.datetime().optional(),
    targetUrl: z.url().optional()
  }),
  z.object({
    type: z.literal(AppointmentEventType.Cancelled),
    appointmentId: z.string(),
    targetUrl: z.url().optional()
  }),
  z.object({
    type: z.literal(AppointmentEventType.AttentionStarted),
    appointmentId: z.string(),
    at: z.iso.datetime().optional(),
    targetUrl: z.url().optional()
  }),
  z.object({
    type: z.literal(AppointmentEventType.Attended),
    appointmentId: z.string(),
    at: z.iso.datetime().optional(),
    targetUrl: z.url().optional()
  })
]);

type WebhookRequest = z.infer<typeof webhookSchema>;

const nextExternalId = () => `turno-${3000 + state.appointments.length}`;

const createAppointment = (
  body: Extract<WebhookRequest, { type: AppointmentEventType.Created }>
) => {
  const patient = patients.find((candidate) => candidate.hceId === body.patientHceId);
  const doctor = doctors.find((candidate) => candidate.externalId === body.doctorExternalId);

  if (!patient || !doctor || !body.startsAt) return undefined;

  const appointment: ExternalAppointment = {
    externalId: nextExternalId(),
    patient,
    doctor,
    startsAt: new Date(body.startsAt).toISOString(),
    status: ExternalAppointmentStatus.Scheduled,
    attentionStartedAt: null,
    attentionEndedAt: null,
    updatedAt: new Date().toISOString()
  };

  state.appointments.push(appointment);

  return appointment;
};

const applyEvent = (body: WebhookRequest) => {
  if (body.type === AppointmentEventType.Created && !body.appointmentId) {
    return createAppointment(body);
  }

  const appointment = state.appointments.find(
    (candidate) => candidate.externalId === body.appointmentId
  );

  if (!appointment) return undefined;

  const updatedAt = new Date().toISOString();

  if (body.type === AppointmentEventType.Rescheduled) {
    const startsAt = body.startsAt
      ? new Date(body.startsAt)
      : new Date(new Date(appointment.startsAt).getTime() + DAY_MS);

    Object.assign(appointment, { startsAt: startsAt.toISOString(), updatedAt });
  }

  if (body.type === AppointmentEventType.Cancelled) {
    Object.assign(appointment, { status: ExternalAppointmentStatus.Cancelled, updatedAt });
  }

  if (body.type === AppointmentEventType.AttentionStarted) {
    Object.assign(appointment, {
      status: ExternalAppointmentStatus.InAttention,
      attentionStartedAt: new Date(body.at ?? updatedAt).toISOString(),
      updatedAt
    });
  }

  if (body.type === AppointmentEventType.Attended) {
    Object.assign(appointment, {
      status: ExternalAppointmentStatus.Attended,
      attentionStartedAt: appointment.attentionStartedAt ?? updatedAt,
      attentionEndedAt: new Date(body.at ?? updatedAt).toISOString(),
      updatedAt
    });
  }

  return appointment;
};

const sendInvalidBody = (response: Parameters<MockHandler>[1], error: z.ZodError) =>
  sendJson(response, 400, { error: 'invalid_body', issues: error.issues });

const lowercaseHeaders = (request: MockRequest) =>
  Object.fromEntries(
    Object.entries(request.headers).map(([key, value]) => [
      key.toLowerCase(),
      Array.isArray(value) ? value.join(', ') : (value ?? '')
    ])
  );

export const handleControl: MockHandler = async (request, response) => {
  const route = `${request.method} ${request.pathname}`;

  if (route === 'POST /__control/reset') {
    resetState();
    sendJson(response, 200, { reset: true });
    return true;
  }

  if (route === 'PUT /__control/hce') {
    const parsed = hceToggleSchema.safeParse(parseJson(request.rawBody));

    if (!parsed.success) {
      sendInvalidBody(response, parsed.error);
      return true;
    }

    state.hceDown = parsed.data.down;
    sendJson(response, 200, { down: state.hceDown });
    return true;
  }

  if (route === 'GET /__control/anthropic/requests') {
    sendJson(response, 200, { requests: state.receivedAnthropicRequests });
    return true;
  }

  if (route === 'PUT /__control/anthropic') {
    const parsed = anthropicScenarioSchema.safeParse(parseJson(request.rawBody));

    if (!parsed.success) {
      sendInvalidBody(response, parsed.error);
      return true;
    }

    state.anthropicScenario = parsed.data.scenario;
    sendJson(response, 200, { scenario: state.anthropicScenario });
    return true;
  }

  if (route === 'POST /__control/appointments/webhooks') {
    const parsed = webhookSchema.safeParse(parseJson(request.rawBody));

    if (!parsed.success) {
      sendInvalidBody(response, parsed.error);
      return true;
    }

    const appointment = applyEvent(parsed.data);

    if (!appointment) {
      sendJson(response, 404, {
        error: 'appointment_not_found',
        message: 'Unknown appointment, patient or doctor'
      });
      return true;
    }

    const result = await emitWebhook({
      type: parsed.data.type,
      appointment,
      targetUrl: parsed.data.targetUrl
    });

    sendJson(response, 200, result);
    return true;
  }

  if (route === 'POST /__sink/webhooks') {
    state.receivedWebhooks.push({
      receivedAt: new Date().toISOString(),
      headers: lowercaseHeaders(request),
      rawBody: request.rawBody
    });
    sendJson(response, 200, { received: true });
    return true;
  }

  if (route === 'GET /__sink/webhooks') {
    sendJson(response, 200, { webhooks: state.receivedWebhooks });
    return true;
  }

  return false;
};

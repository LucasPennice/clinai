import express, { Router } from 'express';
import { pathSegments } from '@clinai/config';
import { webhookController } from '@backend/controllers/webhook.controller.ts';

const WEBHOOK_BODY_LIMIT = '256kb';

export const webhookRoutes = Router().post(
  `/${pathSegments.webhooks.appointments}`,
  express.raw({ type: 'application/json', limit: WEBHOOK_BODY_LIMIT }),
  webhookController.receiveAppointmentEvent
);

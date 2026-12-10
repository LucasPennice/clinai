import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { endpoints } from '@clinai/config';
import { env } from '@backend/infra/env.ts';
import { errorMiddleware, notFoundMiddleware } from '@backend/middleware/error.middleware.ts';
import { originMiddleware } from '@backend/middleware/origin.middleware.ts';
import { respond } from '@backend/respond.ts';
import { appointmentRoutes } from '@backend/routes/appointment.routes.ts';
import { preConsultationRoutes } from '@backend/routes/preConsultation.routes.ts';
import { studyRoutes } from '@backend/routes/study.routes.ts';
import { dashboardRoutes } from '@backend/routes/dashboard.routes.ts';
import { icd10Routes } from '@backend/routes/icd10.routes.ts';
import { authRoutes } from '@backend/routes/auth.routes.ts';
import { webhookRoutes } from '@backend/routes/webhook.routes.ts';

const JSON_BODY_LIMIT = '1mb';

express()
  .set('trust proxy', env.TRUST_PROXY)
  .disable('x-powered-by')
  .use(endpoints.webhooks.base, webhookRoutes)
  .use(cors({ origin: env.WEB_APP_ORIGIN, credentials: true }))
  .use(express.json({ limit: JSON_BODY_LIMIT }))
  .use(cookieParser())
  .use(originMiddleware)
  .get(endpoints.health, (_request, response) => respond.ok(response, { ok: true }))
  .use(endpoints.auth.base, authRoutes)
  .use(endpoints.appointments.base, appointmentRoutes)
  .use(endpoints.preConsultations.base, preConsultationRoutes)
  .use(endpoints.studies.base, studyRoutes)
  .use(endpoints.icd10Codes.base, icd10Routes)
  .use(endpoints.dashboard.base, dashboardRoutes)
  .use(notFoundMiddleware)
  .use(errorMiddleware)
  .listen(env.API_PORT, () => {
    console.log(`API listening on port ${env.API_PORT}`);
  });

import { Router } from 'express';
import { pathSegments } from '@clinai/config';
import { preConsultationController } from '@backend/controllers/preConsultation.controller.ts';
import { authMiddleware, identityMiddleware } from '@backend/middleware/auth.middleware.ts';

const segments = pathSegments.preConsultations;

export const preConsultationRoutes = Router()
  .get(`/${segments.me}`, authMiddleware, identityMiddleware, preConsultationController.listMine)
  .post(
    `/:preConsultationId/${segments.consent}/${segments.accept}`,
    authMiddleware,
    identityMiddleware,
    preConsultationController.acceptConsent
  )
  .post(
    `/:preConsultationId/${segments.consent}/${segments.reject}`,
    authMiddleware,
    identityMiddleware,
    preConsultationController.rejectConsent
  );

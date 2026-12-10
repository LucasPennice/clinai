import { Router } from 'express';
import { pathSegments } from '@clinai/config';
import { anamnesisController } from '@backend/controllers/anamnesis.controller.ts';
import { preConsultationController } from '@backend/controllers/preConsultation.controller.ts';
import { studyController } from '@backend/controllers/study.controller.ts';
import { summaryController } from '@backend/controllers/summary.controller.ts';
import { authMiddleware, identityMiddleware } from '@backend/middleware/auth.middleware.ts';
import { studyFileMiddleware } from '@backend/middleware/studyFile.middleware.ts';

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
  )
  .get(
    `/:preConsultationId/${segments.conversation}`,
    authMiddleware,
    identityMiddleware,
    anamnesisController.getConversation
  )
  .post(
    `/:preConsultationId/${segments.conversation}/${segments.answers}`,
    authMiddleware,
    identityMiddleware,
    anamnesisController.answer
  )
  .post(
    `/:preConsultationId/${segments.conversation}/${segments.followUp}/${segments.retry}`,
    authMiddleware,
    identityMiddleware,
    anamnesisController.retryFollowUp
  )
  .post(
    `/:preConsultationId/${segments.conversation}/${segments.followUp}/${segments.skip}`,
    authMiddleware,
    identityMiddleware,
    anamnesisController.skipFollowUp
  )
  .get(
    `/:preConsultationId/${segments.summary}`,
    authMiddleware,
    identityMiddleware,
    summaryController.getForPatient
  )
  .post(
    `/:preConsultationId/${segments.summary}/${segments.corrections}`,
    authMiddleware,
    identityMiddleware,
    summaryController.applyCorrections
  )
  .post(
    `/:preConsultationId/${segments.summary}/${segments.confirm}`,
    authMiddleware,
    identityMiddleware,
    summaryController.confirm
  )
  .get(
    `/:preConsultationId/${segments.studies}`,
    authMiddleware,
    identityMiddleware,
    studyController.list
  )
  .post(
    `/:preConsultationId/${segments.studies}`,
    authMiddleware,
    identityMiddleware,
    studyFileMiddleware,
    studyController.upload
  )
  .delete(
    `/:preConsultationId/${segments.studies}/:studyId`,
    authMiddleware,
    identityMiddleware,
    studyController.remove
  );

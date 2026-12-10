import { Router } from 'express';
import { pathSegments } from '@clinai/config';
import { appointmentController } from '@backend/controllers/appointment.controller.ts';
import { diagnosisController } from '@backend/controllers/diagnosis.controller.ts';
import { authMiddleware, identityMiddleware } from '@backend/middleware/auth.middleware.ts';

export const appointmentRoutes = Router()
  .get(
    `/${pathSegments.appointments.me}`,
    authMiddleware,
    identityMiddleware,
    appointmentController.getMyAgenda
  )
  .get('/:appointmentId', authMiddleware, identityMiddleware, appointmentController.getAppointment)
  .get(
    `/:appointmentId/${pathSegments.appointments.record}`,
    authMiddleware,
    identityMiddleware,
    appointmentController.getRecord
  )
  .get(
    `/:appointmentId/${pathSegments.appointments.conversation}`,
    authMiddleware,
    identityMiddleware,
    appointmentController.getConversation
  )
  .get(
    `/:appointmentId/${pathSegments.appointments.hceHistory}`,
    authMiddleware,
    identityMiddleware,
    appointmentController.getHceHistory
  )
  .get(
    `/:appointmentId/${pathSegments.appointments.diagnosis}`,
    authMiddleware,
    identityMiddleware,
    diagnosisController.get
  )
  .put(
    `/:appointmentId/${pathSegments.appointments.diagnosis}`,
    authMiddleware,
    identityMiddleware,
    diagnosisController.saveDraft
  )
  .post(
    `/:appointmentId/${pathSegments.appointments.diagnosis}/${pathSegments.appointments.seal}`,
    authMiddleware,
    identityMiddleware,
    diagnosisController.seal
  );

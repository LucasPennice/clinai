import { Router } from 'express';
import { pathSegments } from '@clinai/config';
import { appointmentController } from '@backend/controllers/appointment.controller.ts';
import { authMiddleware, identityMiddleware } from '@backend/middleware/auth.middleware.ts';

export const appointmentRoutes = Router()
  .get(
    `/${pathSegments.appointments.me}`,
    authMiddleware,
    identityMiddleware,
    appointmentController.listMyAppointments
  )
  .get(
    '/:appointmentId',
    authMiddleware,
    identityMiddleware,
    appointmentController.getAppointment
  );

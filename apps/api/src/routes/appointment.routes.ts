import { Router } from 'express';
import { appointmentController } from '@backend/controllers/appointment.controller.ts';
import { authMiddleware, identityMiddleware } from '@backend/middleware/auth.middleware.ts';

export const appointmentRoutes = Router()
  .get('/', authMiddleware, identityMiddleware, appointmentController.listAppointments)
  .get(
    '/:appointmentId',
    authMiddleware,
    identityMiddleware,
    appointmentController.getAppointment
  );

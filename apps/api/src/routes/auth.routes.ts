import { Router } from 'express';
import { pathSegments } from '@clinai/config';
import { authController } from '@backend/controllers/auth.controller.ts';
import { authMiddleware, identityMiddleware } from '@backend/middleware/auth.middleware.ts';

export const authRoutes = Router()
  .post(`/${pathSegments.auth.login}`, authController.login)
  .post(`/${pathSegments.auth.refresh}`, authController.refresh)
  .post(`/${pathSegments.auth.logout}`, authController.logout)
  .get(`/${pathSegments.auth.me}`, authMiddleware, identityMiddleware, authController.me);

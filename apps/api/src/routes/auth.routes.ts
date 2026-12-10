import { Router } from 'express';
import { pathSegments } from '@clinai/config';
import { authController } from '@backend/controllers/auth.controller.ts';

export const authRoutes = Router()
  .post(`/${pathSegments.auth.login}`, authController.login)
  .post(`/${pathSegments.auth.refresh}`, authController.refresh)
  .post(`/${pathSegments.auth.logout}`, authController.logout);

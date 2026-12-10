import { Router } from 'express';
import { pathSegments } from '@clinai/config';
import { indicatorsController } from '@backend/controllers/indicators.controller.ts';
import { authMiddleware, identityMiddleware } from '@backend/middleware/auth.middleware.ts';

const indicatorsPath = `/${pathSegments.dashboard.indicators}`;

export const dashboardRoutes = Router()
  .get(indicatorsPath, authMiddleware, identityMiddleware, indicatorsController.get)
  .get(
    `${indicatorsPath}/${pathSegments.dashboard.export}`,
    authMiddleware,
    identityMiddleware,
    indicatorsController.export
  )
  .get(
    `${indicatorsPath}/:indicator/${pathSegments.dashboard.cases}`,
    authMiddleware,
    identityMiddleware,
    indicatorsController.listCases
  );

import { Router } from 'express';
import { pathSegments } from '@clinai/config';
import { studyController } from '@backend/controllers/study.controller.ts';
import { authMiddleware, identityMiddleware } from '@backend/middleware/auth.middleware.ts';

export const studyRoutes = Router().get(
  `/:studyId/${pathSegments.studies.content}`,
  authMiddleware,
  identityMiddleware,
  studyController.getContent
);

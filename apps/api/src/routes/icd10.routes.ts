import { Router } from 'express';
import { icd10Controller } from '@backend/controllers/icd10.controller.ts';
import { authMiddleware, identityMiddleware } from '@backend/middleware/auth.middleware.ts';

export const icd10Routes = Router().get(
  '/',
  authMiddleware,
  identityMiddleware,
  icd10Controller.search
);

import type { ValidationErrorData } from '@clinai/api';
import type { ZodError } from 'zod';

export const parseZodError = (error: ZodError): ValidationErrorData => ({
  fields: Object.fromEntries(
    error.issues.map((issue) => [issue.path.join('.') || 'general', issue.message])
  )
});

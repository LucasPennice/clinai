import { z } from 'zod';

export const refreshSessionSchema = z.strictObject({
  refreshToken: z.string().min(1).optional()
});

export type RefreshSessionRequest = z.infer<typeof refreshSessionSchema>;

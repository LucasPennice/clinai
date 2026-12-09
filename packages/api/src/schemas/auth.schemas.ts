import { z } from 'zod';
import { ClientPlatform } from '@clinai/domain';

export const refreshSessionSchema = z.strictObject({
  refreshToken: z.string().min(1).optional()
});

export type RefreshSessionRequest = z.infer<typeof refreshSessionSchema>;

export const loginSchema = z.strictObject({
  email: z.email().max(254),
  password: z.string().min(1).max(200),
  platform: z.enum(ClientPlatform)
});

export type LoginRequest = z.infer<typeof loginSchema>;

export const logoutSchema = refreshSessionSchema;

export type LogoutRequest = z.infer<typeof logoutSchema>;

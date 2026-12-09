import { z } from 'zod';

const booleanFlag = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true');

const envSchema = z.object({
  MOCKS_HOST: z.string().min(1).default('127.0.0.1'),
  MOCKS_PORT: z.coerce.number().int().positive().default(4010),
  MOCK_HCE_DOWN: booleanFlag,
  MOCK_HCE_API_KEY: z.string().min(1).default('local-hce-key'),
  MOCK_APPOINTMENTS_API_KEY: z.string().min(1).default('local-appointments-key'),
  APPOINTMENTS_WEBHOOK_SECRET: z.string().min(1).default('local-appointments-webhook-secret'),
  APPOINTMENTS_WEBHOOK_URL: z.url().default('http://127.0.0.1:3000/webhooks/appointments')
});

export const env = envSchema.parse(process.env);

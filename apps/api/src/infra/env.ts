import { z } from 'zod';

const envSchema = z.object({
  API_PORT: z.coerce.number().int().positive().default(3000),
  MEDGEMMA_URL: z.url().default('http://127.0.0.1:8001'),
  MEDGEMMA_TOKEN: z.string().min(16)
});

export const env = envSchema.parse(process.env);

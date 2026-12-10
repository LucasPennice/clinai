import { z } from 'zod';

const BASE64_KEY_BYTES = 32;

const base64Key = z
  .base64()
  .refine((value) => Buffer.from(value, 'base64').length === BASE64_KEY_BYTES, {
    message: `Must be ${BASE64_KEY_BYTES} bytes encoded in base64`
  });

const envSchema = z.object({
  API_PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.url(),
  FIELD_ENCRYPTION_KEY: base64Key,
  BLIND_INDEX_KEY: base64Key,
  ACCESS_TOKEN_SECRET: base64Key,
  WEB_APP_ORIGIN: z.url().default('http://localhost:8081'),
  TRUST_PROXY: z.string().min(1).default('loopback'),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  MEDGEMMA_URL: z.url().default('http://127.0.0.1:8001'),
  MEDGEMMA_TOKEN: z.string().min(16),
  REDIS_URL: z.url().default('redis://127.0.0.1:6379'),
  APPOINTMENTS_WEBHOOK_SECRET: z.string().min(16),
  HCE_BASE_URL: z.url(),
  HCE_API_KEY: z.string().min(1),
  ANTHROPIC_BASE_URL: z.url(),
  ANTHROPIC_API_KEY: z.string().min(1),
  FILE_ENCRYPTION_KEY: base64Key,
  R2_ACCOUNT_ID: z.string().min(1),
  R2_ACCESS_KEY_ID: z.string().min(1),
  R2_SECRET_ACCESS_KEY: z.string().min(1),
  R2_BUCKET: z.string().min(1),
  R2_JURISDICTION: z.enum(['', 'eu']).default(''),
  R2_KEY_PREFIX: z.string().default(''),
  R2_ENDPOINT: z.preprocess((value) => (value === '' ? undefined : value), z.url().optional())
});

export const env = envSchema.parse(process.env);

import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';
import { parseZodError, tryCatchSync } from '@clinai/utils';
import { now } from '@backend/infra/clock.ts';
import { env } from '@backend/infra/env.ts';

const SIGNATURE_TOLERANCE_SECONDS = 300;
const MS_PER_SECOND = 1_000;
const SIGNATURE_PATTERN = /^t=(\d+),v1=([0-9a-f]{64})$/;

const optionalInstant = z.iso
  .datetime()
  .nullish()
  .transform((value) => (value ? new Date(value) : null));

const appointmentEventSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  data: z.object({
    appointment: z.object({
      externalId: z.string().min(1),
      patient: z.object({ hceId: z.string().min(1) }),
      doctor: z.object({ externalId: z.string().min(1), specialty: z.string().min(1) }),
      startsAt: z.iso.datetime().transform((value) => new Date(value)),
      status: z.enum(['scheduled', 'in_attention', 'attended', 'cancelled']),
      attentionStartedAt: optionalInstant,
      attentionEndedAt: optionalInstant,
      updatedAt: z.iso.datetime().transform((value) => new Date(value))
    })
  })
});

export type AppointmentWebhookEvent = z.infer<typeof appointmentEventSchema>;

const unauthorized = () => new BaseError(HttpStatus.Unauthorized, AppErrorCode.UNAUTHORIZED);

const sign = (timestamp: string, rawBody: Buffer) =>
  createHmac('sha256', env.APPOINTMENTS_WEBHOOK_SECRET)
    .update(`${timestamp}.`)
    .update(rawBody)
    .digest();

const isFresh = (timestamp: string) =>
  Math.abs(now().getTime() / MS_PER_SECOND - Number(timestamp)) <= SIGNATURE_TOLERANCE_SECONDS;

const checkSignatureOrThrow = (rawBody: Buffer, signatureHeader: string | undefined) => {
  const [, timestamp, digest] = SIGNATURE_PATTERN.exec(signatureHeader ?? '') ?? [];

  if (!timestamp || !digest || !isFresh(timestamp)) throw unauthorized();

  if (!timingSafeEqual(sign(timestamp, rawBody), Buffer.from(digest, 'hex'))) throw unauthorized();
};

export const readAppointmentsWebhookOrThrow = (
  rawBody: Buffer,
  signatureHeader: string | undefined
): AppointmentWebhookEvent => {
  checkSignatureOrThrow(rawBody, signatureHeader);

  const [json, jsonError] = tryCatchSync((): unknown => JSON.parse(rawBody.toString('utf8')));

  if (jsonError) throw new BaseError(HttpStatus.BadRequest, AppErrorCode.BAD_REQUEST);

  const parsed = appointmentEventSchema.safeParse(json);

  if (!parsed.success) {
    throw new BaseError(
      HttpStatus.BadRequest,
      AppErrorCode.SCHEMA_ERROR,
      parseZodError(parsed.error)
    );
  }

  return parsed.data;
};

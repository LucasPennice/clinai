import {
  DeleteObjectCommand,
  GetObjectCommand,
  NoSuchKey,
  PutObjectCommand,
  S3Client
} from '@aws-sdk/client-s3';
import { Readable } from 'node:stream';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';
import { tryCatch } from '@clinai/utils';
import { env } from '@backend/infra/env.ts';

const R2_REGION = 'auto';
const ENCRYPTED_CONTENT_TYPE = 'application/octet-stream';
const CONNECTION_TIMEOUT_MS = 5_000;
const REQUEST_TIMEOUT_MS = 30_000;

const jurisdictionHost = env.R2_JURISDICTION ? `.${env.R2_JURISDICTION}` : '';

const client = new S3Client({
  region: R2_REGION,
  endpoint:
    env.R2_ENDPOINT ?? `https://${env.R2_ACCOUNT_ID}${jurisdictionHost}.r2.cloudflarestorage.com`,
  forcePathStyle: true,
  requestHandler: {
    connectionTimeout: CONNECTION_TIMEOUT_MS,
    requestTimeout: REQUEST_TIMEOUT_MS
  },
  credentials: {
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY
  }
});

const serviceUnavailable = (cause: unknown) =>
  new BaseError(HttpStatus.ServiceUnavailable, AppErrorCode.SERVICE_UNAVAILABLE, undefined, {
    cause
  });

export const objectKeyFor = (path: string) => `${env.R2_KEY_PREFIX}${path}`;

export const putObject = async (key: string, body: Buffer) => {
  const [, error] = await tryCatch(
    client.send(
      new PutObjectCommand({
        Bucket: env.R2_BUCKET,
        Key: key,
        Body: body,
        ContentType: ENCRYPTED_CONTENT_TYPE
      })
    )
  );

  if (error) throw serviceUnavailable(error);
};

export const deleteObject = async (key: string) => {
  const [, error] = await tryCatch(
    client.send(new DeleteObjectCommand({ Bucket: env.R2_BUCKET, Key: key }))
  );

  if (error) throw serviceUnavailable(error);
};

const readBody = async (key: string) => {
  const response = await client.send(new GetObjectCommand({ Bucket: env.R2_BUCKET, Key: key }));

  return response.Body ? Buffer.from(await response.Body.transformToByteArray()) : null;
};

export const getObject = async (key: string): Promise<Buffer | null> => {
  const [body, error] = await tryCatch(readBody(key));

  if (error instanceof NoSuchKey) return null;

  if (error) throw serviceUnavailable(error);

  return body;
};

const openBody = async (key: string) => {
  const response = await client.send(new GetObjectCommand({ Bucket: env.R2_BUCKET, Key: key }));

  return response.Body instanceof Readable ? response.Body : null;
};

export const openObjectStream = async (key: string): Promise<Readable | null> => {
  const [body, error] = await tryCatch(openBody(key));

  if (error instanceof NoSuchKey) return null;

  if (error) throw serviceUnavailable(error);

  return body;
};

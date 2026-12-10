import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  type DecipherGCM,
  randomBytes
} from 'node:crypto';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';
import { env } from '@backend/infra/env.ts';

const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12;
const CIPHERTEXT_VERSION = 'v1';
const SEPARATOR = '.';

const fieldKey = Buffer.from(env.FIELD_ENCRYPTION_KEY, 'base64');
const blindIndexKey = Buffer.from(env.BLIND_INDEX_KEY, 'base64');
const fileKey = Buffer.from(env.FILE_ENCRYPTION_KEY, 'base64');
const FILE_CIPHERTEXT_VERSION = Buffer.from([1]);
const AUTH_TAG_BYTES = 16;

export const encryptField = (plaintext: string) => {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, fieldKey, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);

  return [CIPHERTEXT_VERSION, iv, cipher.getAuthTag(), ciphertext]
    .map((part) => (typeof part === 'string' ? part : part.toString('base64url')))
    .join(SEPARATOR);
};

export const decryptField = (stored: string) => {
  const [version, iv, authTag, ciphertext] = stored.split(SEPARATOR);

  if (version !== CIPHERTEXT_VERSION || !iv || !authTag || ciphertext === undefined) {
    throw new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR);
  }

  const decipher = createDecipheriv(ALGORITHM, fieldKey, Buffer.from(iv, 'base64url'));
  decipher.setAuthTag(Buffer.from(authTag, 'base64url'));

  return Buffer.concat([
    decipher.update(Buffer.from(ciphertext, 'base64url')),
    decipher.final()
  ]).toString('utf8');
};

export const encryptFile = (plaintext: Buffer) => {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, fileKey, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);

  return Buffer.concat([FILE_CIPHERTEXT_VERSION, iv, cipher.getAuthTag(), ciphertext]);
};

const FILE_HEADER_BYTES = FILE_CIPHERTEXT_VERSION.length + IV_BYTES + AUTH_TAG_BYTES;

const fileDecipher = (header: Buffer) => {
  const ivStart = FILE_CIPHERTEXT_VERSION.length;
  const authTagStart = ivStart + IV_BYTES;

  if (!header.subarray(0, ivStart).equals(FILE_CIPHERTEXT_VERSION)) {
    throw new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR);
  }

  const decipher = createDecipheriv(ALGORITHM, fileKey, header.subarray(ivStart, authTagStart));
  decipher.setAuthTag(header.subarray(authTagStart, FILE_HEADER_BYTES));

  return decipher;
};

export const decryptFile = (stored: Buffer) => {
  const decipher = fileDecipher(stored.subarray(0, FILE_HEADER_BYTES));

  return Buffer.concat([decipher.update(stored.subarray(FILE_HEADER_BYTES)), decipher.final()]);
};

export async function* decryptFileStream(stored: AsyncIterable<Buffer>) {
  let header = Buffer.alloc(0);
  let decipher: DecipherGCM | null = null;

  for await (const chunk of stored) {
    if (decipher) {
      yield decipher.update(chunk);
      continue;
    }

    header = Buffer.concat([header, chunk]);

    if (header.length < FILE_HEADER_BYTES) continue;

    decipher = fileDecipher(header.subarray(0, FILE_HEADER_BYTES));
    yield decipher.update(header.subarray(FILE_HEADER_BYTES));
  }

  if (!decipher) throw new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR);

  yield decipher.final();
}

export const blindIndex = (normalized: string) =>
  createHmac('sha256', blindIndexKey).update(normalized).digest('hex');

const OPAQUE_TOKEN_BYTES = 32;

export const generateOpaqueToken = () => randomBytes(OPAQUE_TOKEN_BYTES).toString('base64url');

export const hashOpaqueToken = (token: string) => createHash('sha256').update(token).digest('hex');

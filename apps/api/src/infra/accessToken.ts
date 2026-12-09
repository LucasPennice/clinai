import { jwtVerify, SignJWT } from 'jose';
import { z } from 'zod';
import { ACCESS_TOKEN_TTL_MINUTES } from '@clinai/config';
import { UserRole } from '@clinai/domain';
import { tryCatch } from '@clinai/utils';
import { env } from '@backend/infra/env.ts';
import type { AuthUser } from '@backend/infra/identity/types.ts';

const ALGORITHM = 'HS256';
const ISSUER = 'clinai-api';

const secret = Buffer.from(env.ACCESS_TOKEN_SECRET, 'base64');

const payloadSchema = z.object({ sub: z.uuid(), role: z.enum(UserRole) });

export const signAccessToken = (user: AuthUser) =>
  new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: ALGORITHM })
    .setSubject(user.id)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_TTL_MINUTES}m`)
    .sign(secret);

export const verifyAccessToken = async (token: string): Promise<AuthUser | null> => {
  const [result] = await tryCatch(
    jwtVerify(token, secret, { algorithms: [ALGORITHM], issuer: ISSUER })
  );
  const parsed = payloadSchema.safeParse(result?.payload);

  return parsed.success ? { id: parsed.data.sub, role: parsed.data.role } : null;
};

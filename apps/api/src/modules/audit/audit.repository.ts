import { db } from '@backend/infra/db.ts';
import { auditEvents } from '@backend/schema/index.ts';
import type { AuditEventInput } from './types.ts';

const insert = async (event: AuditEventInput) => {
  await db.insert(auditEvents).values(event);
};

export const auditRepository = { insert };

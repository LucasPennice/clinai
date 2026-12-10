import { db } from '@backend/infra/db.ts';
import { aiUsage } from '@backend/schema/index.ts';

const recordUsage = async (values: typeof aiUsage.$inferInsert) => {
  await db.insert(aiUsage).values(values);
};

export const aiEgressRepository = { recordUsage };

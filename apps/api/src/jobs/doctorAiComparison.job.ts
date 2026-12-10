import { z } from 'zod';
import { runDoctorAiComparison } from '@backend/workflows/doctorAiComparison.ts';

const payloadSchema = z.object({ comparisonId: z.uuid() });

export const doctorAiComparisonJob = async (payload: unknown) => {
  const { comparisonId } = payloadSchema.parse(payload);

  await runDoctorAiComparison(comparisonId);
};

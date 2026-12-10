import { z } from 'zod';
import { runClinicalSummary } from '@backend/workflows/clinicalSummary.ts';

const payloadSchema = z.object({ preConsultationId: z.uuid() });

export const clinicalSummaryJob = async (payload: unknown) => {
  const { preConsultationId } = payloadSchema.parse(payload);

  await runClinicalSummary(preConsultationId);
};

import { z } from 'zod';
import { runStudyImageAnalysis } from '@backend/workflows/studyAnalysis.ts';

const payloadSchema = z.object({ attachedStudyId: z.uuid() });

export const studyImageAnalysisJob = async (payload: unknown) => {
  const { attachedStudyId } = payloadSchema.parse(payload);

  await runStudyImageAnalysis(attachedStudyId);
};

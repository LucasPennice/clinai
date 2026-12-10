import { z } from 'zod';

import {
  MAX_DIAGNOSIS_NOTE_LENGTH,
  MAX_ICD10_CODE_LENGTH,
  MAX_STUDY_FINDING_LENGTH
} from '../constants/diagnosis.ts';
import { validIdSchema } from './utils.schema.ts';

const studyFindingSchema = z.strictObject({
  attachedStudyId: validIdSchema,
  text: z.string().trim().min(1).max(MAX_STUDY_FINDING_LENGTH)
});

export const saveDiagnosisDraftSchema = z.strictObject({
  icd10Code: z.string().trim().toUpperCase().min(1).max(MAX_ICD10_CODE_LENGTH),
  note: z
    .string()
    .trim()
    .max(MAX_DIAGNOSIS_NOTE_LENGTH)
    .nullish()
    .transform((note) => (note ? note : null)),
  findings: z
    .array(studyFindingSchema)
    .refine(
      (findings) =>
        new Set(findings.map((finding) => finding.attachedStudyId)).size === findings.length
    )
});

export type SaveDiagnosisDraftRequest = z.infer<typeof saveDiagnosisDraftSchema>;

export type SaveDiagnosisDraftInput = z.input<typeof saveDiagnosisDraftSchema>;

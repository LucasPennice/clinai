import type {
  AiImageInterpretation,
  Appointment,
  AttachedStudy,
  Diagnosis,
  DoctorAiComparison,
  Patient,
  PreConsultation
} from '@clinai/domain';
import type { z } from 'zod';
import type { comparisonOutputSchema } from './constants.ts';

export interface ComparisonInput {
  comparisonId: DoctorAiComparison['id'];
  appointmentId: Appointment['id'];
  patientId: Patient['id'];
  preConsultationId: PreConsultation['id'];
  icd10Code: Diagnosis['icd10Code'];
  note: Diagnosis['note'];
  finding: string | null;
  studyType: AttachedStudy['type'];
  interpretation: NonNullable<AiImageInterpretation['interpretation']>;
}

export interface ComparisonPromptInput {
  icd10Code: Diagnosis['icd10Code'];
  icd10Description: string;
  note: Diagnosis['note'];
  finding: string | null;
  studyType: AttachedStudy['type'];
  interpretation: string;
}

export type ComparisonOutput = z.infer<typeof comparisonOutputSchema>;

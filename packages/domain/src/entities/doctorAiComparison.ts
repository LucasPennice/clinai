import type { AiImageInterpretation } from './aiImageInterpretation.ts';
import type { Diagnosis } from './diagnosis.ts';

export enum DoctorAiComparisonStatus {
  Generating = 'generating',
  Ready = 'ready',
  Failed = 'failed'
}

export interface DoctorAiComparisonContent {
  matches: string[];

  differences: string[];

  additionalAiHypotheses: string[];
}

export interface DoctorAiComparison {
  id: string;

  diagnosisId: Diagnosis['id'];

  aiImageInterpretationId: AiImageInterpretation['id'];

  status: DoctorAiComparisonStatus;

  content: DoctorAiComparisonContent | null;

  createdAt: string;
}

export interface DoctorAiComparisonDto {
  status: DoctorAiComparison['status'];

  content: DoctorAiComparison['content'];
}

import type { PreConsultation } from './preConsultation.ts';

export enum AiUsageSource {
  FollowUpQuestion = 'follow_up_question',
  ClinicalSummary = 'clinical_summary',
  SummaryRegeneration = 'summary_regeneration',
  DoctorAiComparison = 'doctor_ai_comparison'
}

export interface AiUsage {
  id: string;

  source: AiUsageSource;

  preConsultationId: PreConsultation['id'] | null;

  model: string;

  inputTokens: number;

  outputTokens: number;

  costUsd: string;

  createdAt: string;
}

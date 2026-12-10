import type { PreConsultation } from '@clinai/domain';

export const preConsultationKeys = {
  all: ['preConsultations'] as const,
  mine: () => [...preConsultationKeys.all, 'mine'] as const,
  conversation: (preConsultationId: PreConsultation['id']) =>
    [...preConsultationKeys.all, 'conversation', preConsultationId] as const,
  summary: (preConsultationId: PreConsultation['id']) =>
    [...preConsultationKeys.all, 'summary', preConsultationId] as const
};

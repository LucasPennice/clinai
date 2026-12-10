import type { PreConsultation } from '@clinai/domain';

export const studyKeys = {
  all: ['studies'] as const,
  list: (preConsultationId: PreConsultation['id']) =>
    [...studyKeys.all, 'list', preConsultationId] as const
};

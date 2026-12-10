import type { AttachedStudy, PreConsultation } from '@clinai/domain';

export const studyKeys = {
  all: ['studies'] as const,
  list: (preConsultationId: PreConsultation['id']) =>
    [...studyKeys.all, 'list', preConsultationId] as const,
  content: (studyId: AttachedStudy['id']) => [...studyKeys.all, 'content', studyId] as const
};

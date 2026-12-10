export const preConsultationKeys = {
  all: ['preConsultations'] as const,
  mine: () => [...preConsultationKeys.all, 'mine'] as const
};

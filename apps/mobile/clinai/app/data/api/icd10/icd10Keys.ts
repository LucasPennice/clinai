export const icd10Keys = {
  all: ['icd10Codes'] as const,
  search: (query: string) => [...icd10Keys.all, 'search', query] as const
};

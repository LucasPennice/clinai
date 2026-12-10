import type { AttachedStudy, Icd10Code } from '@clinai/domain';

export interface DiagnosisFormValues {
  code: Icd10Code | null;

  codeQuery: string;

  note: string;

  findings: Record<AttachedStudy['id'], string>;
}

import type { Icd10Code } from '@clinai/domain';

export interface Icd10FieldProps {
  query: string;

  selected: Icd10Code | null;

  editable: boolean;

  onChangeQuery: (query: string) => void;

  onPick: (code: Icd10Code) => void;
}

import type { FilterOption } from './FilterOption';

export interface FilterGroupProps {
  label: string;

  options: FilterOption[];

  selectedId: string | null;

  onSelect: (id: string | null) => void;
}

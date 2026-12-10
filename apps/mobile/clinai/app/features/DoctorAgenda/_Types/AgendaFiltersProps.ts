import type { AgendaFilter } from '@clinai/domain';

export interface AgendaFiltersProps {
  filter: AgendaFilter;
  onChange: (filter: AgendaFilter) => void;
}

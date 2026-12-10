import { AgendaFilter } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { doctorAgenda } = getTranslations('doctorAgenda');

export const AGENDA_FILTER_OPTIONS = [
  { filter: AgendaFilter.All, label: doctorAgenda.filters.all },
  { filter: AgendaFilter.Completed, label: doctorAgenda.filters.completed },
  { filter: AgendaFilter.Urgent, label: doctorAgenda.filters.urgent },
  { filter: AgendaFilter.NotCompleted, label: doctorAgenda.filters.notCompleted }
];

export interface AgendaHeaderProps {
  date: string;
  isToday: boolean;
  appointmentCount: number | null;
  onPreviousDay: () => void;
  onNextDay: () => void;
  onToday: () => void;
  onGoToDate: (isoDate: string) => void;
}

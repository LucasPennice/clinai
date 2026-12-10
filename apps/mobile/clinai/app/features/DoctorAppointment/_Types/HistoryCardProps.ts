import type { DoctorHceHistoryDto } from '@clinai/domain';

export interface HistoryCardProps {
  hceHistory: DoctorHceHistoryDto | undefined;

  isLoading: boolean;

  isError: boolean;
}

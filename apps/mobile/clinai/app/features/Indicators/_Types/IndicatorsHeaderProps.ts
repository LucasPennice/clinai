export interface IndicatorsHeaderProps {
  scope: string;

  periodLabel: string | null;

  isSampleData: boolean;

  canExport: boolean;

  isExporting: boolean;

  hasExportFailed: boolean;

  onExport: () => void;
}

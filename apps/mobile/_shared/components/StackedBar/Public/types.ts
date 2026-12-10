export interface StackedBarSegment {
  fraction: number;

  color: string;
}

export interface StackedBarProps {
  segments: StackedBarSegment[];

  trackColor: string;

  height: number;

  radius: number;

  loadingLabel: string;

  testID?: string;
}

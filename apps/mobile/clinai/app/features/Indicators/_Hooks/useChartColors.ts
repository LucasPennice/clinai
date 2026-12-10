import { useUnistyles } from 'react-native-unistyles';

export function useChartColors() {
  const { theme } = useUnistyles();

  return {
    track: theme.colors.surfaceMuted,
    primary: theme.colors.primary,
    dark: theme.colors.text,
    warning: theme.colors.urgent
  };
}

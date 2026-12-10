import { Indicators } from '@mobile/features/Indicators/Public/Indicators';

const stayOnIndicators = () => undefined;

export function AdminHomePage() {
  return <Indicators onSelectSection={stayOnIndicators} />;
}

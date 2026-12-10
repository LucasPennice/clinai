import { ScreenProvider } from '@clinai/mobile-shared/components/Screen/Public/ScreenProvider';
import { useCurrentUserQuery } from '@mobile/data/api/auth/useCurrentUserQuery';
import { QueryProvider } from '@mobile/data/api/query/QueryProvider';
import { SplashPage } from '@mobile/pages/SplashPage';
import { Navigation } from './navigation/Navigation';

const linking = { prefixes: ['clinai://'] };

function SessionNavigation() {
  const { isLoading } = useCurrentUserQuery();

  return isLoading ? <SplashPage /> : <Navigation linking={linking} />;
}

export function App() {
  return (
    <ScreenProvider>
      <QueryProvider>
        <SessionNavigation />
      </QueryProvider>
    </ScreenProvider>
  );
}

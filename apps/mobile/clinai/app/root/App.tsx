import { Caladea_700Bold } from '@expo-google-fonts/caladea';
import { Carlito_400Regular, Carlito_700Bold } from '@expo-google-fonts/carlito';
import { useFonts } from 'expo-font';
import { ScreenProvider } from '@clinai/mobile-shared/components/Screen/Public/ScreenProvider';
import { useCurrentUserQuery } from '@mobile/data/api/auth/useCurrentUserQuery';
import { QueryProvider } from '@mobile/data/api/query/QueryProvider';
import { SplashPage } from '@mobile/pages/SplashPage';
import { Navigation } from './navigation/Navigation';

const linking = { prefixes: ['clinai://'] };

const appFonts = { Caladea_700Bold, Carlito_400Regular, Carlito_700Bold };

function SessionNavigation() {
  const { isLoading } = useCurrentUserQuery();
  const [fontsLoaded] = useFonts(appFonts);

  return isLoading || !fontsLoaded ? <SplashPage /> : <Navigation linking={linking} />;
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

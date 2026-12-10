import { createApiClient } from '@clinai/api';
import { ClientPlatform } from '@clinai/domain';
import { Platform } from 'react-native';
import { environment } from '@clinai/mobile-shared/infra/external/environment/environment';
import { authKeys } from '@mobile/data/api/auth/authKeys';
import { queryClient } from '@mobile/data/api/query/queryClient';
import { sessionStorage } from '@mobile/data/store/session/sessionStorage';

const endSession = () => queryClient.setQueryData(authKeys.me(), null);

export const apiClient = createApiClient({
  baseUrl: environment.apiUrl,
  session: {
    platform: Platform.select({
      web: ClientPlatform.Web,
      android: ClientPlatform.Android,
      default: ClientPlatform.Ios
    }),
    storage: sessionStorage,
    onSessionExpired: endSession
  }
});

import { Platform } from 'react-native';

const DEFAULT_API_URL = 'http://localhost:3000';

export const environment = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL,
  isWeb: Platform.OS === 'web'
};

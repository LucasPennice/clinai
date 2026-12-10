import { LoginTestId } from '@mobile/features/Login/_Constants/loginTestIds';

export const getLoginErrorTestId = (key: string) =>
  `${LoginTestId.Error}-${key.toLowerCase().replaceAll('_', '-')}`;

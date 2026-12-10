import { useState } from 'react';
import type { NavigationAction } from '@react-navigation/native';
import { useNavigation, usePreventRemove } from '@react-navigation/native';

export function useLeaveGuard(shouldGuard: boolean) {
  const navigation = useNavigation();
  const [blockedAction, setBlockedAction] = useState<NavigationAction | null>(null);

  usePreventRemove(shouldGuard, ({ data }) => setBlockedAction(data.action));

  const stay = () => setBlockedAction(null);

  const leave = () => {
    if (blockedAction) navigation.dispatch(blockedAction);
    setBlockedAction(null);
  };

  return { isAsking: blockedAction !== null, stay, leave };
}

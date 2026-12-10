import { useEffect, useRef } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { Keyboard } from 'react-native';

export function useFollowLatestMessage() {
  const messageList = useRef<ScrollViewInstance>(null);

  const scrollToLatest = () => messageList.current?.scrollToEnd({ animated: true });

  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', () =>
      messageList.current?.scrollToEnd({ animated: true })
    );

    return () => subscription.remove();
  }, []);

  return { messageList, scrollToLatest };
}

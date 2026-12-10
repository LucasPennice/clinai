import { useEffect, useState } from 'react';

export function useDebouncedText(text: string, delayMs: number) {
  const [debounced, setDebounced] = useState(text);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(text), delayMs);

    return () => clearTimeout(timer);
  }, [text, delayMs]);

  return debounced;
}

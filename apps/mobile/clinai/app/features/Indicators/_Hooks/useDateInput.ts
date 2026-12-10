import { useState } from 'react';
import { formatDateInput } from '@mobile/data/utils/formatDateInput';
import { formatIsoDate } from '@mobile/data/utils/formatIsoDate';
import { parseDateInput } from '@mobile/data/utils/parseDateInput';

export function useDateInput(isoDate: string, onChange: (isoDate: string) => void) {
  const [input, setInput] = useState(formatIsoDate(isoDate));

  const change = (text: string) => {
    const formatted = formatDateInput(text);
    const parsed = parseDateInput(formatted);

    setInput(formatted);

    if (parsed) onChange(parsed);
  };

  return { input, change };
}

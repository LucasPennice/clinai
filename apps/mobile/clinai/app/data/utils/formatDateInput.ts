const MAX_DATE_DIGITS = 8;

export const formatDateInput = (text: string) => {
  const digits = text.replace(/\D/g, '').slice(0, MAX_DATE_DIGITS);

  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
};

const DIACRITICS = /\p{Diacritic}/gu;

export const foldSearchText = (text: string) =>
  text.normalize('NFD').replace(DIACRITICS, '').toLowerCase().trim();

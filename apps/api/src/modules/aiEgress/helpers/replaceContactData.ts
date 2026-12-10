import { pseudonyms } from './pseudonyms.ts';

const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu;
const PHONE = /\+?\(?\d[\d\s().-]{6,}\d/g;
const DNI = /\b(?:\d{1,2}\.\d{3}\.\d{3}|\d{7,8})\b/g;
const MIN_PHONE_DIGITS = 10;

const digitCount = (value: string) => value.replace(/\D/g, '').length;

export const replaceContactData = (text: string) =>
  text
    .replace(EMAIL, pseudonyms.email)
    .replace(PHONE, (match) =>
      match.startsWith('+') || digitCount(match) >= MIN_PHONE_DIGITS ? pseudonyms.phone : match
    )
    .replace(DNI, pseudonyms.dni);

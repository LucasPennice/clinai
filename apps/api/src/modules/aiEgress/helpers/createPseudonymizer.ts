import type { PseudonymizedSubject, ReidentificationMap } from '../types.ts';
import { pseudonyms } from './pseudonyms.ts';
import { replaceContactData } from './replaceContactData.ts';
import { replaceDates } from './replaceDates.ts';

const ACCENTED: Record<string, string> = {
  a: '[aáàä]',
  e: '[eéèë]',
  i: '[iíìï]',
  o: '[oóòö]',
  u: '[uúùü]',
  n: '[nñ]'
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const plainLetters = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '');

const namePattern = (name: string) =>
  new RegExp(
    `(?<![\\p{L}\\p{N}])${[...plainLetters(name).toLowerCase()]
      .map((letter) => ACCENTED[letter] ?? escapeRegExp(letter))
      .join('')
      .replace(/\s+/g, '\\s+')}(?![\\p{L}\\p{N}])`,
    'giu'
  );

const nameVariants = (subject: PseudonymizedSubject) =>
  [
    `${subject.firstName} ${subject.lastName}`,
    `${subject.lastName} ${subject.firstName}`,
    `${subject.lastName}, ${subject.firstName}`,
    subject.lastName,
    subject.firstName,
    ...subject.lastName.split(/\s+/),
    ...subject.firstName.split(/\s+/)
  ]
    .map((name) => name.trim())
    .filter((name, index, names) => name.length > 1 && names.indexOf(name) === index);

const parseBirthDate = (value: string) => {
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);

  return Number.isNaN(date.getTime()) ? null : date;
};

export const createPseudonymizer = (subject: PseudonymizedSubject, at: Date) => {
  const birthDate = parseBirthDate(subject.birthDate);
  const exactIdentifiers = (
    [
      [subject.email, pseudonyms.email],
      [subject.hceId, pseudonyms.record],
      [subject.phone, pseudonyms.phone],
      [subject.dni, pseudonyms.dni]
    ] as const
  ).flatMap(([value, pseudonym]) =>
    value ? [{ pattern: new RegExp(escapeRegExp(value), 'gi'), pseudonym }] : []
  );
  const names = nameVariants(subject).map(namePattern);
  const reidentificationMap: ReidentificationMap = new Map([
    [pseudonyms.patient, `${subject.firstName} ${subject.lastName}`]
  ]);

  const pseudonymize = (text: string) => {
    const withoutExact = exactIdentifiers.reduce(
      (current, { pattern, pseudonym }) => current.replace(pattern, pseudonym),
      text
    );
    const withoutContact = replaceContactData(replaceDates(withoutExact, { at, birthDate }));

    return names.reduce((current, pattern) => current.replace(pattern, pseudonyms.patient), withoutContact);
  };

  return { pseudonymize, reidentificationMap };
};

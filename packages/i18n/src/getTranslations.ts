import esAR from './locales/es-AR/index.ts';
import type { Namespace, Translations } from './types.ts';

export function getTranslations<T extends Namespace>(...namespaces: T[]): Pick<Translations, T> {
  return Object.fromEntries(namespaces.map((namespace) => [namespace, esAR[namespace]])) as Pick<
    Translations,
    T
  >;
}

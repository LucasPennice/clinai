import type esAR from './locales/es-AR/index.ts';

export enum Language {
  SpanishArgentina = 'es-AR'
}

export type Translations = typeof esAR;

export type Namespace = keyof Translations;

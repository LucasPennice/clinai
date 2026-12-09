import { pathSegments } from './pathSegments.ts';

const s = pathSegments;
const b = s.base;

export const endpoints = {
  health: `/${b.health}`,

  auth: {
    base: `/${b.auth}`,
    refresh: `/${b.auth}/${s.auth.refresh}`
  },

  appointments: {
    base: `/${b.appointments}`
  },

  preConsultations: {
    base: `/${b.preConsultations}`
  },

  studies: {
    base: `/${b.studies}`
  },

  diagnoses: {
    base: `/${b.diagnoses}`
  },

  dashboard: {
    base: `/${b.dashboard}`
  }
} as const;

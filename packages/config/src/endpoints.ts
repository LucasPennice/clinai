import { pathSegments } from './pathSegments.ts';

const s = pathSegments;
const b = s.base;

export const endpoints = {
  health: `/${b.health}`,

  auth: {
    base: `/${b.auth}`,
    login: `/${b.auth}/${s.auth.login}`,
    refresh: `/${b.auth}/${s.auth.refresh}`,
    logout: `/${b.auth}/${s.auth.logout}`,
    me: `/${b.auth}/${s.auth.me}`
  },

  appointments: {
    base: `/${b.appointments}`,
    me: `/${b.appointments}/${s.appointments.me}`,
    byId: (appointmentId: string) => `/${b.appointments}/${appointmentId}`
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
  },

  webhooks: {
    base: `/${b.webhooks}`,
    appointments: `/${b.webhooks}/${s.webhooks.appointments}`
  }
} as const;

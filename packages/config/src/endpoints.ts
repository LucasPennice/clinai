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
    base: `/${b.preConsultations}`,
    me: `/${b.preConsultations}/${s.preConsultations.me}`,
    acceptConsent: (preConsultationId: string) =>
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.consent}/${s.preConsultations.accept}`,
    rejectConsent: (preConsultationId: string) =>
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.consent}/${s.preConsultations.reject}`,
    conversation: (preConsultationId: string) =>
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.conversation}`,
    answers: (preConsultationId: string) =>
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.conversation}/${s.preConsultations.answers}`,
    retryFollowUp: (preConsultationId: string) =>
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.conversation}/${s.preConsultations.followUp}/${s.preConsultations.retry}`,
    skipFollowUp: (preConsultationId: string) =>
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.conversation}/${s.preConsultations.followUp}/${s.preConsultations.skip}`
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

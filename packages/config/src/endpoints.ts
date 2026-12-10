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
    byId: (appointmentId: string) => `/${b.appointments}/${appointmentId}`,
    record: (appointmentId: string) =>
      `/${b.appointments}/${appointmentId}/${s.appointments.record}`,
    conversation: (appointmentId: string) =>
      `/${b.appointments}/${appointmentId}/${s.appointments.conversation}`,
    hceHistory: (appointmentId: string) =>
      `/${b.appointments}/${appointmentId}/${s.appointments.hceHistory}`,
    diagnosis: (appointmentId: string) =>
      `/${b.appointments}/${appointmentId}/${s.appointments.diagnosis}`,
    sealDiagnosis: (appointmentId: string) =>
      `/${b.appointments}/${appointmentId}/${s.appointments.diagnosis}/${s.appointments.seal}`,
    aiAnalysis: (appointmentId: string) =>
      `/${b.appointments}/${appointmentId}/${s.appointments.aiAnalysis}`,
    concordanceEvaluation: (appointmentId: string, attachedStudyId: string) =>
      `/${b.appointments}/${appointmentId}/${s.appointments.aiAnalysis}/${s.appointments.studies}/${attachedStudyId}/${s.appointments.concordanceEvaluation}`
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
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.conversation}/${s.preConsultations.followUp}/${s.preConsultations.skip}`,
    summary: (preConsultationId: string) =>
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.summary}`,
    summaryCorrections: (preConsultationId: string) =>
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.summary}/${s.preConsultations.corrections}`,
    confirmSummary: (preConsultationId: string) =>
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.summary}/${s.preConsultations.confirm}`,
    studies: (preConsultationId: string) =>
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.studies}`,
    study: (preConsultationId: string, studyId: string) =>
      `/${b.preConsultations}/${preConsultationId}/${s.preConsultations.studies}/${studyId}`
  },

  studies: {
    base: `/${b.studies}`,
    content: (studyId: string) => `/${b.studies}/${studyId}/${s.studies.content}`
  },

  diagnoses: {
    base: `/${b.diagnoses}`
  },

  icd10Codes: {
    base: `/${b.icd10Codes}`
  },

  dashboard: {
    base: `/${b.dashboard}`,
    indicators: `/${b.dashboard}/${s.dashboard.indicators}`,
    indicatorCases: (indicator: string) =>
      `/${b.dashboard}/${s.dashboard.indicators}/${indicator}/${s.dashboard.cases}`,
    export: `/${b.dashboard}/${s.dashboard.indicators}/${s.dashboard.export}`
  },

  webhooks: {
    base: `/${b.webhooks}`,
    appointments: `/${b.webhooks}/${s.webhooks.appointments}`
  }
} as const;

export const pathSegments = {
  base: {
    health: 'health',
    auth: 'auth',
    appointments: 'appointments',
    preConsultations: 'pre-consultations',
    studies: 'studies',
    diagnoses: 'diagnoses',
    icd10Codes: 'icd10-codes',
    dashboard: 'dashboard',
    webhooks: 'webhooks'
  },
  auth: {
    login: 'login',
    refresh: 'refresh',
    logout: 'logout',
    me: 'me'
  },
  appointments: {
    me: 'me',
    record: 'record',
    conversation: 'conversation',
    hceHistory: 'hce-history',
    diagnosis: 'diagnosis',
    seal: 'seal',
    aiAnalysis: 'ai-analysis',
    studies: 'studies',
    concordanceEvaluation: 'concordance-evaluation'
  },
  preConsultations: {
    me: 'me',
    consent: 'consent',
    accept: 'accept',
    reject: 'reject',
    conversation: 'conversation',
    answers: 'answers',
    followUp: 'follow-up',
    retry: 'retry',
    skip: 'skip',
    summary: 'summary',
    corrections: 'corrections',
    confirm: 'confirm',
    studies: 'studies'
  },
  studies: {
    content: 'content'
  },
  dashboard: {
    indicators: 'indicators',
    cases: 'cases',
    export: 'export'
  },
  webhooks: {
    appointments: 'appointments'
  }
} as const;

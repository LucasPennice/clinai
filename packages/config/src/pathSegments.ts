export const pathSegments = {
  base: {
    health: 'health',
    auth: 'auth',
    appointments: 'appointments',
    preConsultations: 'pre-consultations',
    studies: 'studies',
    diagnoses: 'diagnoses',
    dashboard: 'dashboard',
    webhooks: 'webhooks'
  },
  auth: {
    login: 'login',
    refresh: 'refresh',
    logout: 'logout'
  },
  appointments: {
    me: 'me'
  },
  webhooks: {
    appointments: 'appointments'
  }
} as const;

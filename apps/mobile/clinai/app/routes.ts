export enum ROUTES {
  Login = 'Login',
  Patient = 'Patient',
  PatientHome = 'PatientHome',
  PatientConsent = 'PatientConsent',
  PatientConversation = 'PatientConversation',
  PatientStudies = 'PatientStudies',
  Doctor = 'Doctor',
  DoctorHome = 'DoctorHome',
  Admin = 'Admin',
  AdminHome = 'AdminHome'
}

export type PreConsultationRouteParams = {
  preConsultationId: string;
};

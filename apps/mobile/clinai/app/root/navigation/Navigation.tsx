import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdminHomePage } from '@mobile/pages/AdminHomePage';
import { DoctorAiAnalysisPage } from '@mobile/pages/DoctorAiAnalysisPage';
import { DoctorAppointmentPage } from '@mobile/pages/DoctorAppointmentPage';
import { DoctorDiagnosisPage } from '@mobile/pages/DoctorDiagnosisPage';
import { DoctorHomePage } from '@mobile/pages/DoctorHomePage';
import { DoctorIndicatorsPage } from '@mobile/pages/DoctorIndicatorsPage';
import { LoginPage } from '@mobile/pages/LoginPage';
import { PatientConsentPage } from '@mobile/pages/PatientConsentPage';
import { PatientConversationPage } from '@mobile/pages/PatientConversationPage';
import { PatientHomePage } from '@mobile/pages/PatientHomePage';
import { PatientStudiesPage } from '@mobile/pages/PatientStudiesPage';
import { PatientSummaryPage } from '@mobile/pages/PatientSummaryPage';
import { ROUTES } from '@mobile/routes';
import {
  useIsAdminSession,
  useIsDoctorSession,
  useIsPatientSession,
  useIsSignedOut
} from './sessionRole';

const screenOptions = { headerShown: false };

const PatientStack = createNativeStackNavigator({
  screenOptions,
  screens: {
    [ROUTES.PatientHome]: { screen: PatientHomePage, linking: '' },
    [ROUTES.PatientConsent]: {
      screen: PatientConsentPage,
      linking: 'pre-consultas/:preConsultationId/consentimiento'
    },
    [ROUTES.PatientConversation]: {
      screen: PatientConversationPage,
      linking: 'pre-consultas/:preConsultationId/conversacion'
    },
    [ROUTES.PatientStudies]: {
      screen: PatientStudiesPage,
      linking: 'pre-consultas/:preConsultationId/estudios'
    },
    [ROUTES.PatientSummary]: {
      screen: PatientSummaryPage,
      linking: 'pre-consultas/:preConsultationId/resumen'
    }
  }
});

const DoctorStack = createNativeStackNavigator({
  screenOptions,
  screens: {
    [ROUTES.DoctorHome]: { screen: DoctorHomePage, linking: '' },
    [ROUTES.DoctorAppointment]: {
      screen: DoctorAppointmentPage,
      linking: 'turnos/:appointmentId'
    },
    [ROUTES.DoctorDiagnosis]: {
      screen: DoctorDiagnosisPage,
      linking: 'turnos/:appointmentId/diagnostico'
    },
    [ROUTES.DoctorAiAnalysis]: {
      screen: DoctorAiAnalysisPage,
      linking: 'turnos/:appointmentId/analisis-ia'
    },
    [ROUTES.DoctorIndicators]: { screen: DoctorIndicatorsPage, linking: 'indicadores' }
  }
});

const AdminStack = createNativeStackNavigator({
  screenOptions,
  screens: {
    [ROUTES.AdminHome]: { screen: AdminHomePage, linking: '' }
  }
});

const RootStack = createNativeStackNavigator({
  screenOptions,
  groups: {
    SignedOut: {
      if: useIsSignedOut,
      screens: { [ROUTES.Login]: { screen: LoginPage, linking: '' } }
    },
    Patient: {
      if: useIsPatientSession,
      screens: { [ROUTES.Patient]: { screen: PatientStack, linking: 'paciente' } }
    },
    Doctor: {
      if: useIsDoctorSession,
      screens: { [ROUTES.Doctor]: { screen: DoctorStack, linking: 'medico' } }
    },
    Admin: {
      if: useIsAdminSession,
      screens: { [ROUTES.Admin]: { screen: AdminStack, linking: 'admin' } }
    }
  }
});

export const Navigation = createStaticNavigation(RootStack);

type RootStackType = typeof RootStack;

declare module '@react-navigation/core' {
  interface RootNavigator extends RootStackType {}
}

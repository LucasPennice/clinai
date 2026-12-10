import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdminHomePage } from '@mobile/pages/AdminHomePage';
import { DoctorHomePage } from '@mobile/pages/DoctorHomePage';
import { LoginPage } from '@mobile/pages/LoginPage';
import { PatientHomePage } from '@mobile/pages/PatientHomePage';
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
    [ROUTES.PatientHome]: { screen: PatientHomePage, linking: '' }
  }
});

const DoctorStack = createNativeStackNavigator({
  screenOptions,
  screens: {
    [ROUTES.DoctorHome]: { screen: DoctorHomePage, linking: '' }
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

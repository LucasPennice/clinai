import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DoctorHomePage } from '@mobile/pages/DoctorHomePage';
import { PatientHomePage } from '@mobile/pages/PatientHomePage';
import { SignedOutPage } from '@mobile/pages/SignedOutPage';
import { ROUTES } from '@mobile/routes';
import { useIsDoctorSession, useIsPatientSession, useIsSignedOut } from './sessionRole';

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

const RootStack = createNativeStackNavigator({
  screenOptions,
  groups: {
    SignedOut: {
      if: useIsSignedOut,
      screens: { [ROUTES.SignedOut]: { screen: SignedOutPage, linking: '' } }
    },
    Patient: {
      if: useIsPatientSession,
      screens: { [ROUTES.Patient]: { screen: PatientStack, linking: 'paciente' } }
    },
    Doctor: {
      if: useIsDoctorSession,
      screens: { [ROUTES.Doctor]: { screen: DoctorStack, linking: 'medico' } }
    }
  }
});

export const Navigation = createStaticNavigation(RootStack);

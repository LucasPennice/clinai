import common from './common.ts';
import consent from './consent.ts';
import conversation from './conversation.ts';
import doctorAgenda from './doctorAgenda.ts';
import doctorAiAnalysis from './doctorAiAnalysis.ts';
import doctorAppointment from './doctorAppointment.ts';
import doctorDiagnosis from './doctorDiagnosis.ts';
import doctorSidebar from './doctorSidebar.ts';
import errors from './errors.ts';
import home from './home.ts';
import login from './login.ts';
import patientHome from './patientHome.ts';
import preConsultation from './preConsultation.ts';
import studies from './studies.ts';
import summary from './summary.ts';

const esAR = {
  common,

  consent,

  conversation,

  doctorAgenda,

  doctorAiAnalysis,

  doctorAppointment,

  doctorDiagnosis,
  doctorSidebar,

  errors,

  home,

  login,

  patientHome,

  preConsultation,

  studies,

  summary
} as const;

export default esAR;

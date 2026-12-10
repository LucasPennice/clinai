import common from './common.ts';
import consent from './consent.ts';
import conversation from './conversation.ts';
import doctorAgenda from './doctorAgenda.ts';
import doctorAiAnalysis from './doctorAiAnalysis.ts';
import doctorAppointment from './doctorAppointment.ts';
import doctorDiagnosis from './doctorDiagnosis.ts';
import errors from './errors.ts';
import home from './home.ts';
import indicators from './indicators.ts';
import login from './login.ts';
import patientHome from './patientHome.ts';
import preConsultation from './preConsultation.ts';
import studies from './studies.ts';
import summary from './summary.ts';
import workspaceSidebar from './workspaceSidebar.ts';

const esAR = {
  common,

  consent,

  conversation,

  doctorAgenda,

  doctorAiAnalysis,

  doctorAppointment,

  doctorDiagnosis,

  errors,

  home,

  indicators,

  login,

  patientHome,

  preConsultation,

  studies,

  summary,

  workspaceSidebar
} as const;

export default esAR;

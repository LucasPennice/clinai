import common from './common.ts';
import consent from './consent.ts';
import conversation from './conversation.ts';
import errors from './errors.ts';
import home from './home.ts';
import login from './login.ts';
import patientHome from './patientHome.ts';
import preConsultation from './preConsultation.ts';

const esAR = {
  common,

  consent,

  conversation,

  errors,

  home,

  login,

  patientHome,

  preConsultation
} as const;

export default esAR;

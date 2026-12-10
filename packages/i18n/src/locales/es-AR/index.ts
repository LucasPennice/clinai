import common from './common.ts';
import errors from './errors.ts';
import home from './home.ts';
import login from './login.ts';

const esAR = {
  common,

  errors,

  home,

  login
} as const;

export default esAR;

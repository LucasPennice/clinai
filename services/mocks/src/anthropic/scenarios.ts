export enum AnthropicScenario {
  FollowUpQuestion = 'follow_up_question',
  StructuredFollowUp = 'structured_follow_up',
  FollowUpAlarm = 'follow_up_alarm',
  InvalidFollowUp = 'invalid_follow_up',
  Timeout = 'timeout',
  ClinicalSummary = 'clinical_summary',
  InvalidClinicalSummary = 'invalid_clinical_summary',
  Overloaded = 'overloaded',
  RateLimited = 'rate_limited'
}

export const SCENARIO_HEADER = 'x-mock-scenario';

const PSEUDONYM = /\[[A-Z_]+\]/;

const clinicalSummary = {
  reason: 'Dolor de garganta y fiebre de tres días de evolución',
  symptoms: ['Odinofagia', 'Fiebre de hasta 38,5 °C', 'Decaimiento general'],
  evolution: 'Comenzó hace tres días con dolor al tragar; la fiebre apareció al segundo día.',
  medication: ['Ibuprofeno 400 mg cada 8 horas desde hace dos días'],
  history: ['Hipertensión arterial en tratamiento', 'Alergia a la penicilina'],
  plainLanguageSummary:
    'Hace tres días que te duele la garganta y desde ayer tenés fiebre. Estás tomando ibuprofeno.'
};

const structuredFollowUp = {
  question: '¿El hormigueo aparece cuando estás quieto o cuando movés la mano?',
  options: ['Cuando estoy quieto', 'Cuando la muevo', 'Las dos', 'No sé'],
  isPossibleAlarm: false
};

const alarmFollowUp = {
  question: '¿Ese dolor te apareció de golpe y te cuesta respirar?',
  options: ['Sí', 'No'],
  isPossibleAlarm: true
};

const invalidFollowUp = {
  question: '',
  options: ['Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis']
};

export const TIMEOUT_DELAY_MS = 9_000;

const invalidClinicalSummary = Object.fromEntries(
  Object.entries(clinicalSummary).filter(([field]) => field !== 'reason')
);

const addressing = (subject: string | undefined, text: string) =>
  subject ? `${subject}: ${text.charAt(0).toLowerCase()}${text.slice(1)}` : text;

export const findPseudonym = (requestText: string) => PSEUDONYM.exec(requestText)?.[0];

export type AnsweredScenario = Exclude<
  AnthropicScenario,
  AnthropicScenario.Overloaded | AnthropicScenario.RateLimited | AnthropicScenario.Timeout
>;

export const textForScenario = (scenario: AnsweredScenario, subject: string | undefined) => {
  if (scenario === AnthropicScenario.StructuredFollowUp) return JSON.stringify(structuredFollowUp);

  if (scenario === AnthropicScenario.FollowUpAlarm) return JSON.stringify(alarmFollowUp);

  if (scenario === AnthropicScenario.InvalidFollowUp) return JSON.stringify(invalidFollowUp);

  if (scenario === AnthropicScenario.FollowUpQuestion) {
    return '¿Desde cuándo tenés ese dolor y notaste si empeora con algún movimiento o al respirar?';
  }

  if (scenario === AnthropicScenario.InvalidClinicalSummary) {
    return JSON.stringify(invalidClinicalSummary);
  }

  return JSON.stringify({
    ...clinicalSummary,
    plainLanguageSummary: addressing(subject, clinicalSummary.plainLanguageSummary)
  });
};

export const errorByScenario: Record<
  AnthropicScenario.Overloaded | AnthropicScenario.RateLimited,
  { status: number; type: string; message: string; headers: Record<string, string> }
> = {
  [AnthropicScenario.Overloaded]: {
    status: 529,
    type: 'overloaded_error',
    message: 'Overloaded',
    headers: {}
  },
  [AnthropicScenario.RateLimited]: {
    status: 429,
    type: 'rate_limit_error',
    message: 'Number of request tokens has exceeded your per-minute rate limit',
    headers: { 'retry-after': '1' }
  }
};

export enum AnthropicScenario {
  FollowUpQuestion = 'follow_up_question',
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

const invalidClinicalSummary = Object.fromEntries(
  Object.entries(clinicalSummary).filter(([field]) => field !== 'reason')
);

const addressing = (subject: string | undefined, text: string) =>
  subject ? `${subject}: ${text.charAt(0).toLowerCase()}${text.slice(1)}` : text;

export const findPseudonym = (requestText: string) => PSEUDONYM.exec(requestText)?.[0];

export const textForScenario = (
  scenario:
    | AnthropicScenario.FollowUpQuestion
    | AnthropicScenario.ClinicalSummary
    | AnthropicScenario.InvalidClinicalSummary,
  subject: string | undefined
) => {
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

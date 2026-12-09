export enum AnthropicScenario {
  FollowUpQuestion = 'follow_up_question',
  ClinicalSummary = 'clinical_summary',
  InvalidClinicalSummary = 'invalid_clinical_summary',
  Overloaded = 'overloaded',
  RateLimited = 'rate_limited'
}

export const SCENARIO_HEADER = 'x-mock-scenario';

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

export const textByScenario: Record<
  | AnthropicScenario.FollowUpQuestion
  | AnthropicScenario.ClinicalSummary
  | AnthropicScenario.InvalidClinicalSummary,
  string
> = {
  [AnthropicScenario.FollowUpQuestion]:
    '¿Desde cuándo tenés ese dolor y notaste si empeora con algún movimiento o al respirar?',
  [AnthropicScenario.ClinicalSummary]: JSON.stringify(clinicalSummary),
  [AnthropicScenario.InvalidClinicalSummary]: JSON.stringify(invalidClinicalSummary)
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

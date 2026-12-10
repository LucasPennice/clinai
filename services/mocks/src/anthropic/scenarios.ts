export enum AnthropicScenario {
  FollowUpQuestion = 'follow_up_question',
  StructuredFollowUp = 'structured_follow_up',
  FollowUpAlarm = 'follow_up_alarm',
  InvalidFollowUp = 'invalid_follow_up',
  Timeout = 'timeout',
  ClinicalSummary = 'clinical_summary',
  AllergyDiscrepancySummary = 'allergy_discrepancy_summary',
  InvalidClinicalSummary = 'invalid_clinical_summary',
  DoctorAiComparison = 'doctor_ai_comparison',
  InvalidDoctorAiComparison = 'invalid_doctor_ai_comparison',
  Overloaded = 'overloaded',
  RateLimited = 'rate_limited'
}

export const SCENARIO_HEADER = 'x-mock-scenario';

const PSEUDONYM = /\[[A-Z_]+\]/;

const clinicalSummary = {
  doctorVersion: {
    reasonForVisit: 'Dolor de garganta y fiebre de tres días de evolución',
    symptoms: [
      {
        description: 'Odinofagia',
        onset: 'Hace tres días',
        intensity: '6/10',
        evolution: 'Persistente'
      },
      {
        description: 'Fiebre',
        onset: 'Hace dos días',
        intensity: 'Hasta 38,5 °C',
        evolution: 'Intermitente'
      }
    ],
    currentMedication: 'Ibuprofeno 400 mg cada 8 horas desde hace dos días',
    allergies: 'No refiere',
    medicalHistory: 'Hipertensión arterial en tratamiento',
    hceDiscrepancies: []
  },
  plainLanguageVersion: {
    reason_for_visit: 'Te duele la garganta y tenés fiebre',
    since: 'Hace tres días',
    other_symptoms: 'Fiebre de hasta 38,5 y cansancio',
    medication: 'Ibuprofeno cada 8 horas',
    allergies: 'Dijiste que no tenés alergias'
  }
};

const allergyDiscrepancySummary = {
  ...clinicalSummary,
  doctorVersion: {
    ...clinicalSummary.doctorVersion,
    allergies: 'Niega alergias; la HCE registra alergia a la penicilina',
    hceDiscrepancies: [
      {
        topic: 'Alergias',
        patientReport: 'Niega alergias conocidas',
        hceRecord: 'Penicilina (urticaria)'
      }
    ]
  }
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

const doctorAiComparison = {
  matches: [
    'Ambos describen una consolidación en la base pulmonar derecha compatible con neumonía.'
  ],
  differences: [
    'El médico no menciona el tamaño de la silueta cardíaca; MedGemma la describe como normal.'
  ],
  additionalAiHypotheses: [
    'MedGemma señala ausencia de derrame pleural, no registrada por el médico.'
  ]
};

const invalidDoctorAiComparison = {
  matches: [''],
  differences: []
};

const invalidClinicalSummary = {
  doctorVersion: { ...clinicalSummary.doctorVersion, reasonForVisit: '' },
  plainLanguageVersion: clinicalSummary.plainLanguageVersion
};

const addressing = (subject: string | undefined, text: string) =>
  subject ? `${subject}: ${text.charAt(0).toLowerCase()}${text.slice(1)}` : text;

const findPseudonym = (requestText: string) => PSEUDONYM.exec(requestText)?.[0];

const PATIENT_CORRECTION =
  /- (reason_for_visit|since|other_symptoms|medication|allergies): (.*?)(?=\\n|"|$)/g;

const findPatientCorrections = (requestText: string) =>
  Object.fromEntries(
    [...requestText.matchAll(PATIENT_CORRECTION)].map(([, section, text]) => [section, text])
  );

export type AnsweredScenario = Exclude<
  AnthropicScenario,
  AnthropicScenario.Overloaded | AnthropicScenario.RateLimited | AnthropicScenario.Timeout
>;

export const textForScenario = (scenario: AnsweredScenario, requestText: string) => {
  const subject = findPseudonym(requestText);

  if (scenario === AnthropicScenario.StructuredFollowUp) return JSON.stringify(structuredFollowUp);

  if (scenario === AnthropicScenario.FollowUpAlarm) return JSON.stringify(alarmFollowUp);

  if (scenario === AnthropicScenario.InvalidFollowUp) return JSON.stringify(invalidFollowUp);

  if (scenario === AnthropicScenario.FollowUpQuestion) {
    return '¿Desde cuándo tenés ese dolor y notaste si empeora con algún movimiento o al respirar?';
  }

  if (scenario === AnthropicScenario.DoctorAiComparison) return JSON.stringify(doctorAiComparison);

  if (scenario === AnthropicScenario.InvalidDoctorAiComparison) {
    return JSON.stringify(invalidDoctorAiComparison);
  }

  if (scenario === AnthropicScenario.InvalidClinicalSummary) {
    return JSON.stringify(invalidClinicalSummary);
  }

  const summary =
    scenario === AnthropicScenario.AllergyDiscrepancySummary
      ? allergyDiscrepancySummary
      : clinicalSummary;

  return JSON.stringify({
    ...summary,
    plainLanguageVersion: {
      ...summary.plainLanguageVersion,
      reason_for_visit: addressing(subject, summary.plainLanguageVersion.reason_for_visit),
      ...findPatientCorrections(requestText)
    }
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

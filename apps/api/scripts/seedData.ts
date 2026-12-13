import {
  ConcordanceRating,
  type DoctorAiComparisonContent,
  type DoctorSummaryContent,
  type PlainLanguageSummaryContent,
  PlainLanguageSummarySection,
  Sex,
  UserRole
} from '@clinai/domain';
import type { AppointmentSchedule } from '@clinai/utils';

export const SPECIALTY = { slug: 'clinica-medica', name: 'Clínica médica' };

export const ADMIN = {
  role: UserRole.Admin,
  firstName: 'Admin',
  lastName: 'Ficticio',
  email: 'admin@clinai.test'
};

export const LOCKOUT_ADMIN = {
  role: UserRole.Admin,
  firstName: 'Bloqueo',
  lastName: 'Ficticio',
  email: 'bloqueo@clinai.test'
};

export const DOCTORS = [
  {
    externalId: 'prof-01',
    licenseNumber: 'MP-00001',
    firstName: 'Prueba',
    lastName: 'Uno',
    email: 'medico1@clinai.test'
  },
  {
    externalId: 'prof-02',
    licenseNumber: 'MP-00002',
    firstName: 'Prueba',
    lastName: 'Dos',
    email: 'medico2@clinai.test'
  }
];

export enum SeedScenario {
  Completed = 'completed',
  Incomplete = 'incomplete',
  Urgent = 'urgent',
  NotStarted = 'not_started',
  ConsentRejected = 'consent_rejected',
  Demo = 'demo',
  OtherDoctor = 'other_doctor'
}

export interface SeedPatient {
  index: number;
  firstName: string;
  sex: Sex;
  appointmentId: string;
  appointmentExternalId: string;
  doctorExternalId: string;
  schedule: AppointmentSchedule;
  scenario: SeedScenario;
  hasSeedStudy?: boolean;
}

export const PATIENTS: SeedPatient[] = [
  {
    index: 1,
    firstName: 'Completa',
    sex: Sex.Female,
    appointmentId: '00000000-0000-4000-8000-000000001001',
    appointmentExternalId: 'turno-1001',
    doctorExternalId: 'prof-01',
    schedule: { todaySlot: 2 },
    scenario: SeedScenario.Completed
  },
  {
    index: 2,
    firstName: 'Incompleta',
    sex: Sex.Male,
    appointmentId: '00000000-0000-4000-8000-000000001002',
    appointmentExternalId: 'turno-1002',
    doctorExternalId: 'prof-01',
    schedule: { todaySlot: 3 },
    scenario: SeedScenario.Incomplete
  },
  {
    index: 3,
    firstName: 'Urgente',
    sex: Sex.Male,
    appointmentId: '00000000-0000-4000-8000-000000001003',
    appointmentExternalId: 'turno-1003',
    doctorExternalId: 'prof-01',
    schedule: { todaySlot: 4 },
    scenario: SeedScenario.Urgent
  },
  {
    index: 4,
    firstName: 'SinIniciar',
    sex: Sex.Female,
    appointmentId: '00000000-0000-4000-8000-000000001004',
    appointmentExternalId: 'turno-1004',
    doctorExternalId: 'prof-01',
    schedule: { todaySlot: 5 },
    scenario: SeedScenario.NotStarted
  },
  {
    index: 5,
    firstName: 'Rechazo',
    sex: Sex.Female,
    appointmentId: '00000000-0000-4000-8000-000000001005',
    appointmentExternalId: 'turno-1005',
    doctorExternalId: 'prof-01',
    schedule: { todaySlot: 6 },
    scenario: SeedScenario.ConsentRejected
  },
  {
    index: 6,
    firstName: 'Demo',
    sex: Sex.Male,
    appointmentId: '00000000-0000-4000-8000-000000001006',
    appointmentExternalId: 'turno-1006',
    doctorExternalId: 'prof-01',
    schedule: { hoursFromNow: 20 },
    scenario: SeedScenario.Demo
  },
  {
    index: 7,
    firstName: 'OtroMedico',
    sex: Sex.Female,
    appointmentId: '00000000-0000-4000-8000-000000002001',
    appointmentExternalId: 'turno-2001',
    doctorExternalId: 'prof-02',
    schedule: { todaySlot: 2 },
    scenario: SeedScenario.OtherDoctor
  },
  {
    index: 8,
    firstName: 'Lejano',
    sex: Sex.Male,
    appointmentId: '00000000-0000-4000-8000-000000002002',
    appointmentExternalId: 'turno-2002',
    doctorExternalId: 'prof-02',
    schedule: { hoursFromNow: 48 },
    scenario: SeedScenario.NotStarted
  },
  {
    index: 9,
    firstName: 'Empezado',
    sex: Sex.Female,
    appointmentId: '00000000-0000-4000-8000-000000002003',
    appointmentExternalId: 'turno-2003',
    doctorExternalId: 'prof-02',
    schedule: { hoursFromNow: -1 },
    scenario: SeedScenario.Incomplete
  },
  {
    index: 10,
    firstName: 'Corregida',
    sex: Sex.Female,
    appointmentId: '00000000-0000-4000-8000-000000002004',
    appointmentExternalId: 'turno-2004',
    doctorExternalId: 'prof-02',
    schedule: { todaySlot: 8 },
    scenario: SeedScenario.NotStarted
  },
  {
    index: 11,
    firstName: 'SinResumen',
    sex: Sex.Male,
    appointmentId: '00000000-0000-4000-8000-000000002005',
    appointmentExternalId: 'turno-2005',
    doctorExternalId: 'prof-02',
    schedule: { todaySlot: 9 },
    scenario: SeedScenario.NotStarted
  },
  {
    index: 12,
    firstName: 'Revisada',
    sex: Sex.Female,
    appointmentId: '00000000-0000-4000-8000-000000002006',
    appointmentExternalId: 'turno-2006',
    doctorExternalId: 'prof-02',
    schedule: { todaySlot: 10 },
    scenario: SeedScenario.NotStarted
  },
  {
    index: 13,
    firstName: 'Estudios',
    sex: Sex.Male,
    appointmentId: '00000000-0000-4000-8000-000000002007',
    appointmentExternalId: 'turno-2007',
    doctorExternalId: 'prof-02',
    schedule: { todaySlot: 11 },
    scenario: SeedScenario.Incomplete
  },
  {
    index: 14,
    firstName: 'Adjuntos',
    sex: Sex.Female,
    appointmentId: '00000000-0000-4000-8000-000000002008',
    appointmentExternalId: 'turno-2008',
    doctorExternalId: 'prof-02',
    schedule: { todaySlot: 12 },
    scenario: SeedScenario.Incomplete,
    hasSeedStudy: true
  },
  {
    index: 15,
    firstName: 'Analisis',
    sex: Sex.Male,
    appointmentId: '00000000-0000-4000-8000-000000002009',
    appointmentExternalId: 'turno-2009',
    doctorExternalId: 'prof-02',
    schedule: { todaySlot: 13 },
    scenario: SeedScenario.Incomplete
  }
];

const twoDigits = (value: number) => String(value).padStart(2, '0');

export const patientIdentity = (patient: Pick<SeedPatient, 'index'>) => ({
  lastName: 'Ficticio',
  email: `paciente${patient.index}@clinai.test`,
  dni: `990000${twoDigits(patient.index)}`,
  birthDate: `${1960 + patient.index * 4}-${twoDigits(patient.index)}-15`,
  phone: `+54 341 000-00${twoDigits(patient.index)}`,
  hceId: `hce-00${twoDigits(patient.index)}`
});

export const CONSENT_TEXT_VERSION = 'v1';

export const COMPLETED_SUMMARY: {
  doctorContent: DoctorSummaryContent;
  plainLanguageContent: PlainLanguageSummaryContent;
} = {
  doctorContent: {
    reasonForVisit: 'Tos con expectoración y fiebre',
    symptoms: [
      {
        description: 'Tos productiva',
        onset: 'Hace cinco días',
        intensity: 'Moderada',
        evolution: 'Persistente, sin mejoría'
      },
      {
        description: 'Fiebre',
        onset: 'Hace dos días',
        intensity: 'Hasta 38,5 °C',
        evolution: 'Intermitente, con decaimiento'
      }
    ],
    currentMedication: 'Enalapril 10 mg cada 12 horas; ibuprofeno 400 mg a demanda',
    allergies: 'Penicilina',
    medicalHistory: 'Hipertensión arterial',
    alarmSymptoms: [],
    hceDiscrepancies: []
  },
  plainLanguageContent: {
    [PlainLanguageSummarySection.ReasonForVisit]: 'Tenés tos con flema y fiebre',
    [PlainLanguageSummarySection.Since]: 'La tos empezó hace cinco días y la fiebre hace dos',
    [PlainLanguageSummarySection.OtherSymptoms]: 'Fiebre de hasta 38,5 y cansancio',
    [PlainLanguageSummarySection.Medication]:
      'Enalapril dos veces por día e ibuprofeno cuando lo necesitás',
    [PlainLanguageSummarySection.Allergies]: 'Penicilina'
  }
};

export const COMPLETED_FIRST_DRAFT: typeof COMPLETED_SUMMARY = {
  doctorContent: {
    ...COMPLETED_SUMMARY.doctorContent,
    currentMedication: 'Enalapril 10 mg cada 12 horas'
  },
  plainLanguageContent: {
    ...COMPLETED_SUMMARY.plainLanguageContent,
    [PlainLanguageSummarySection.Medication]: 'Enalapril dos veces por día'
  }
};

export const COMPLETED_CORRECTIONS = [
  {
    section: PlainLanguageSummarySection.Medication,
    text: 'También tomo ibuprofeno cuando lo necesito',
    incorporatedInVersion: 2
  },
  {
    section: PlainLanguageSummarySection.Allergies,
    text: 'Creo que también soy alérgica al polen',
    incorporatedInVersion: null
  }
];

export const SEED_CHEST_XRAY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

export const COMPLETED_INTERPRETATION =
  'Opacidad alveolar en el lóbulo inferior derecho compatible con consolidación. Silueta cardíaca de tamaño normal. Sin derrame pleural. Sugiere proceso neumónico.';

export const SEED_COMPARISON_CONTENT: DoctorAiComparisonContent = {
  matches: ['El médico y la IA describen una neumonía en la base derecha.'],
  differences: ['La IA no menciona el antecedente de hipertensión que registró el médico.'],
  additionalAiHypotheses: ['Derrame pleural incipiente.']
};

export const SEED_HISTORICAL_DIAGNOSIS_CODE = 'J18.9';

export interface SeedConcordanceCase {
  daysAgo: number;
  rating: ConcordanceRating;
}

export interface SeedConcordanceHistory {
  patient: Pick<SeedPatient, 'index' | 'firstName' | 'sex' | 'doctorExternalId'>;
  appointmentIdPrefix: string;
  cases: SeedConcordanceCase[];
}

const ratedCases = (firstDaysAgo: number, ratings: ConcordanceRating[]): SeedConcordanceCase[] =>
  ratings.map((rating, offset) => ({ daysAgo: firstDaysAgo + offset, rating }));

const repeat = (rating: ConcordanceRating, times: number) =>
  Array.from({ length: times }, () => rating);

export const CONCORDANCE_HISTORY: SeedConcordanceHistory[] = [
  {
    patient: { index: 16, firstName: 'HistorialUno', sex: Sex.Female, doctorExternalId: 'prof-01' },
    appointmentIdPrefix: '30',
    cases: [
      ...ratedCases(2, [
        ...repeat(ConcordanceRating.DoesNotMatch, 4),
        ...repeat(ConcordanceRating.Matches, 3),
        ...repeat(ConcordanceRating.Partial, 2)
      ]),
      { daysAgo: 40, rating: ConcordanceRating.DoesNotMatch }
    ]
  },
  {
    patient: { index: 17, firstName: 'HistorialDos', sex: Sex.Male, doctorExternalId: 'prof-02' },
    appointmentIdPrefix: '40',
    cases: ratedCases(2, [
      ...repeat(ConcordanceRating.DoesNotMatch, 4),
      ...repeat(ConcordanceRating.Matches, 4),
      ...repeat(ConcordanceRating.Partial, 2)
    ])
  }
];

export const historicalAppointmentId = (history: SeedConcordanceHistory, position: number) =>
  `00000000-0000-4000-8000-00000000${history.appointmentIdPrefix}${twoDigits(position)}`;

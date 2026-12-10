const indicators = {
  title: 'Indicadores',

  doctorScope: 'Tus consultas',

  clinicScope: 'Toda la clínica',

  periodRange: 'del {{from}} al {{to}}',

  sampleData: 'Datos de ejemplo',

  loadError: 'No pudimos cargar los indicadores. Probá de nuevo en un rato.',

  casesLoadError: 'No pudimos cargar los casos. Probá de nuevo en un rato.',

  exportAction: 'Exportar',

  exporting: 'Exportando…',

  exportError: 'No pudimos exportar los indicadores. Probá de nuevo.',

  fileName: 'indicadores-{{from}}-{{to}}.csv',

  periodLabel: 'Período',

  periods: {
    thisMonth: 'Este mes',
    previousMonth: 'Mes anterior',
    lastThreeMonths: 'Últimos 3 meses',
    range: 'Rango'
  },

  rangeFromLabel: 'Desde',

  rangeToLabel: 'Hasta',

  datePlaceholder: 'DD/MM/AAAA',

  doctorLabel: 'Médico',

  allDoctors: 'Todos',

  specialtyLabel: 'Especialidad',

  allSpecialties: 'Todas',

  empty: '—',

  cards: {
    completion: 'Completitud de pre-consulta',
    timeToComplete: 'Tiempo para completarla',
    consultationDuration: 'Duración de la consulta',
    concordance: 'Concordancia con la IA',
    summaryUsage: 'Uso del resumen',
    urgencies: 'Urgencias detectadas',
    aiCost: 'Costo de IA',
    consentRejection: 'Rechazo del consentimiento'
  },

  openCases: 'Ver casos de {{indicator}}',

  percent: '{{value}}%',

  minutes: '{{value}} min',

  usd: 'US$ {{value}}',

  ratioDetail: '{{count}} de {{total}} turnos',

  averageDetail: 'promedio de {{count}} pre-consultas',

  durationDetail: 'con pre-consulta · {{without}} sin',

  concordanceDetail: 'coincide en {{matches}} de {{total}} estudios',

  summaryUsageDetail: 'abierto antes de sellar en {{count}} de {{total}}',

  urgenciesDetail: '{{tree}} por árbol · {{ai}} por IA',

  aiCostDetail: 'por pre-consulta completa · total US$ {{total}}',

  consentRejectionDetail: '{{count}} de {{total}} decisiones',

  lowConcordance:
    'Concordancia baja: {{percentage}}% de las {{total}} evaluaciones no coincide con la IA.',

  charts: {
    loading: 'Cargando gráfico',
    duration: 'Duración de la consulta',
    withPreConsultation: 'Con pre-consulta',
    withoutPreConsultation: 'Sin pre-consulta',
    durationDifference: 'Diferencia: {{minutes}} minutos por turno.',
    concordance: 'Concordancia por resultado',
    urgencies: 'Urgentes por origen',
    noData: 'Sin datos en el período.'
  },

  concordanceResults: {
    matches: 'Coincide',
    partial: 'Coincide parcialmente',
    doesNotMatch: 'No coincide'
  },

  urgencySources: {
    tree: 'Árbol',
    ai: 'IA'
  },

  legendItem: '{{label}} · {{count}}',

  backToIndicators: 'Volver a indicadores',

  casesCount: '{{count}} casos',

  noCases: 'No hay casos en el período.',

  columns: {
    date: 'Fecha',
    doctor: 'Médico',
    patient: 'Paciente',
    outcome: 'Resultado',
    value: 'Valor'
  },

  outcomes: {
    completed: 'Completa',
    completed_without_summary: 'Completa sin resumen',
    in_progress: 'En curso',
    not_started: 'Sin iniciar',
    rejected: 'Rechazada',
    accepted: 'Aceptada',
    with_pre_consultation: 'Con pre-consulta',
    without_pre_consultation: 'Sin pre-consulta',
    matches: 'Coincide',
    partial: 'Coincide parcialmente',
    does_not_match: 'No coincide',
    opened_before_seal: 'Abierta antes de sellar',
    not_opened_before_seal: 'No abierta antes de sellar',
    urgent_by_tree: 'Urgente por árbol',
    urgent_by_ai: 'Urgente por IA'
  },

  caseDiagnosis: 'Diagnóstico: {{diagnosis}}',

  caseInterpretation: 'IA: {{interpretation}}',

  caseComment: 'Comentario: {{comment}}'
} as const;

export default indicators;

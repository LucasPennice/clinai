const doctorAgenda = {
  brand: 'ClinAI',

  menuLabel: 'Menú',

  agenda: 'Agenda',

  indicators: 'Indicadores',

  todayTitle: 'Agenda de hoy',

  dayTitle: 'Agenda del día',

  daySummary: '{{date}} · {{count}}',

  oneAppointment: '1 turno',

  appointmentCount: '{{count}} turnos',

  previousDay: 'Día anterior',

  nextDay: 'Día siguiente',

  today: 'Hoy',

  dateLabel: 'Ir a la fecha',

  datePlaceholder: 'DD/MM/AAAA',

  filtersLabel: 'Filtrar turnos',

  filters: {
    all: 'Todos',
    completed: 'Completas',
    urgent: 'Urgentes',
    notCompleted: 'Sin completar'
  },

  columns: {
    time: 'Hora',
    patient: 'Paciente',
    reason: 'Motivo',
    preConsultation: 'Pre-consulta',
    studies: 'Estudios'
  },

  patientWithAge: '{{name}}, {{age}}',

  noData: 'Sin datos',

  noStudies: 'Sin estudios',

  status: {
    notStarted: 'Sin iniciar',
    inProgress: 'En curso',
    incomplete: 'Incompleta',
    completed: 'Completa',
    completedWithoutSummary: 'Completa sin resumen',
    noPreConsultation: 'Sin pre-consulta'
  },

  urgent: 'Urgente',

  urgencySource: {
    tree: 'Lo marcó el árbol de preguntas',
    ai: 'Lo marcó la IA en la conversación'
  },

  studyTypes: {
    chestXray: 'Rx de tórax',
    otherXray: 'Otra Rx',
    labAnalysis: 'Laboratorio',
    otherReport: 'Informe'
  },

  attended: 'Atendido',

  open: 'Abrir',

  openPatient: 'Abrir la ficha de {{name}}',

  empty: 'No hay turnos para este día.',

  emptyFiltered: 'No hay turnos con este filtro.',

  loadError: 'No pudimos cargar la agenda. Probá de nuevo en un momento.'
} as const;

export default doctorAgenda;

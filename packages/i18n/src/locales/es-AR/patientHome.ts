const patientHome = {
  brand: 'ClinAI',

  greeting: 'Hola, {{firstName}}',

  nextAppointment: 'Próximo turno',

  nextAppointments: 'Próximos turnos',

  appointmentWhen: '{{date}} · {{time}}',

  status: {
    notStarted: 'Pre-consulta pendiente',

    inProgress: 'Pre-consulta en curso',

    completed: 'Pre-consulta completa',

    rejected: 'Pre-consulta rechazada'
  },

  description: {
    notStarted:
      'Contestá unas preguntas antes del turno así tu médico llega con tu información lista. Lleva unos 5 minutos.',

    notEnabled: 'La pre-consulta se habilita 24 horas antes del turno.',

    inProgress: 'Retomá donde dejaste. Tus respuestas quedaron guardadas.',

    completed: 'Listo. Tu médico va a ver tus respuestas antes del turno.',

    rejected: 'Elegiste no completar la pre-consulta con IA para este turno.',

    summaryReady: 'Resumen listo para revisar.',

    summaryPreparing: 'Estamos preparando tu resumen.'
  },

  startPreConsultation: 'Completar pre-consulta',

  continuePreConsultation: 'Continuar pre-consulta',

  reviewSummary: 'Revisar resumen',

  quickAccess: 'Accesos rápidos',

  myStudies: 'Mis estudios',

  empty: 'No tenés turnos próximos.',

  loadError: 'No pudimos cargar tus turnos.'
} as const;

export default patientHome;

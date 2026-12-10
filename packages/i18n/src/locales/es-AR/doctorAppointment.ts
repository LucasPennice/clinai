const doctorAppointment = {
  back: 'Volver a la agenda',

  loadError: 'No pudimos cargar la ficha. Probá de nuevo en un momento.',

  patientAge: '{{age}} años',

  appointmentTime: 'Turno {{time}}',

  completedOn: 'Pre-consulta completada {{when}} ({{duration}})',

  completedOnWithoutDuration: 'Pre-consulta completada {{when}}',

  today: 'hoy {{time}}',

  yesterday: 'ayer {{time}}',

  onDate: '{{date}} {{time}}',

  durationMinutes: '{{minutes}} min',

  durationUnderAMinute: 'menos de 1 min',

  statusLine: {
    notStarted: 'Pre-consulta sin iniciar',
    inProgress: 'Pre-consulta en curso',
    incomplete: 'Pre-consulta incompleta',
    completedWithoutSummary: 'Pre-consulta completada sin resumen',
    noPreConsultation: 'Sin pre-consulta'
  },

  registerDiagnosis: 'Registrar diagnóstico',

  registerDiagnosisSoon: 'El registro del diagnóstico llega con la próxima pantalla.',

  notices: {
    incomplete: 'La pre-consulta quedó incompleta: ves lo que el paciente llegó a responder.',
    inProgress:
      'El paciente todavía está completando la pre-consulta: ves lo que respondió hasta ahora.',
    notStarted: 'El paciente todavía no empezó la pre-consulta.',
    rejected: 'El paciente no aceptó la pre-consulta.'
  },

  summary: {
    title: 'Resumen clínico',
    confirmed: 'Generado por IA · confirmado por el paciente',
    notConfirmed: 'Generado por IA · sin confirmar',
    noSummary: 'Sin resumen: ver conversación',
    noSummaryWithoutConversation: 'Sin resumen',
    generating: 'Generando el resumen…',
    alarmsTitle: 'Síntomas de alarma',
    alarmSource: {
      tree: 'Detectado por el árbol de preguntas',
      ai: 'Detectado por la IA'
    },
    reasonForVisit: 'Motivo',
    symptoms: 'Síntomas',
    symptomDetail: '{{description}}: {{onset}} · {{intensity}} · {{evolution}}',
    currentMedication: 'Medicación',
    allergies: 'Alergias',
    medicalHistory: 'Antecedentes referidos',
    discrepanciesTitle: 'Diferencias con la historia clínica',
    discrepancy: 'El paciente dice: {{patient}} · La historia clínica dice: {{hce}}',
    patientCorrected: 'El paciente corrigió: {{text}}',
    pendingCorrectionsTitle: 'Correcciones sin incorporar al resumen',
    viewConversation: 'Ver conversación completa'
  },

  history: {
    title: 'Antecedentes',
    source: 'Desde la historia clínica',
    unavailable: 'Historia clínica no disponible en este momento.',
    notFound: 'El paciente no tiene registros en la historia clínica.',
    loading: 'Consultando la historia clínica…',
    condition: '{{description}} (desde {{since}})',
    medication: '{{name}} {{dose}}, {{frequency}}',
    allergy: 'Alergia a {{substance}} ({{reaction}})',
    surgery: '{{procedure}} ({{year}})',
    noAllergies: 'Sin alergias registradas',
    conditions: 'Enfermedades',
    medications: 'Medicación habitual',
    allergies: 'Alergias',
    surgeries: 'Cirugías'
  },

  studies: {
    title: 'Estudios adjuntos',
    none: 'El paciente no adjuntó estudios.',
    uploaded: '{{date}} · cargado por el paciente',
    aiLocked: 'Análisis IA disponible después de tu diagnóstico',
    view: 'Ver estudio',
    viewNamed: 'Ver {{type}}'
  },

  viewer: {
    close: 'Cerrar el estudio',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    zoomReset: 'Tamaño original',
    imageLabel: 'Imagen del estudio: {{type}}',
    loading: 'Cargando el estudio…',
    loadError: 'No pudimos abrir el estudio. Probá de nuevo en un momento.',
    pdfHint: 'Los PDF se abren en una pestaña nueva del navegador.',
    openPdf: 'Abrir el PDF'
  },

  conversation: {
    title: 'Conversación completa',
    close: 'Cerrar la conversación',
    loading: 'Cargando la conversación…',
    loadError: 'No pudimos cargar la conversación.',
    empty: 'No hay mensajes.',
    sender: {
      patient: 'Paciente',
      tree: 'Pregunta',
      ai: 'Repregunta de IA'
    },
    aiMark: 'IA',
    alarm: 'Alarma'
  }
} as const;

export default doctorAppointment;

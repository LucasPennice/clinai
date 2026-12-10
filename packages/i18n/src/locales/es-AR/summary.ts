const summary = {
  headerTitle: 'Tu resumen',

  back: 'Volver',

  title: 'Revisá que esté todo bien',

  aiNotice:
    'Lo armó el asistente con IA a partir de tus respuestas. Si algo no es correcto, corregilo antes de enviarlo.',

  sections: {
    reasonForVisit: 'Motivo',

    since: 'Desde cuándo',

    otherSymptoms: 'Otros síntomas',

    medication: 'Medicación actual',

    allergies: 'Alergias'
  },

  studies: 'Estudios',

  noStudies: 'No adjuntaste estudios',

  studyTypes: {
    chestXray: 'Radiografía de tórax',
    otherXray: 'Otra radiografía',
    labAnalysis: 'Análisis de laboratorio',
    otherReport: 'Otro informe'
  },

  studyWithDate: '{{type}} ({{date}})',

  correct: 'Corregir',

  cancelCorrection: 'Cancelar',

  change: 'Cambiar',

  correctionLabel: 'Corrección de {{section}}',

  correctionPlaceholder: 'Escribí cómo es en realidad',

  remainingCorrections: 'Te quedan {{count}} correcciones',

  remainingCorrection: 'Te queda 1 corrección',

  noCorrectionsLeft: 'Si algo más no está bien, contáselo a tu médico en la consulta.',

  applyCorrections: 'Aplicar correcciones',

  preparing: 'Estamos preparando tu resumen…',

  updating: 'Actualizando tu resumen…',

  correctionKept: 'Guardamos tu corrección; tu médico la va a ver.',

  notGenerated: 'No pudimos armar tu resumen; tu médico va a ver tus respuestas completas.',

  confirm: 'Confirmar y enviar',

  doctorWillRead: 'Lo va a leer {{doctorName}} antes de tu turno.',

  confirmed: 'Ya enviaste tu resumen a tu médico.',

  closed: 'El turno ya empezó; no se puede cambiar el resumen.',

  loadError: 'No pudimos cargar tu resumen.'
} as const;

export default summary;

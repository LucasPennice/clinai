const doctorAiAnalysis = {
  back: 'Volver al diagnóstico',

  title: 'Tu diagnóstico y el análisis IA',

  meta: '{{patient}} · Diagnóstico sellado el {{date}} a las {{time}}',

  loadError: 'No pudimos cargar el análisis IA. Probá de nuevo en un momento.',

  studyTab: 'Rx de tórax del {{date}}',

  diagnosis: {
    label: 'Tu diagnóstico',
    code: '{{code}} · {{description}}',
    noFindings: 'No registraste hallazgos para este estudio.'
  },

  interpretation: {
    label: 'Interpretación de MedGemma',
    disclaimer: 'Asistencia, no diagnóstico',
    processing: 'El análisis todavía se está procesando.',
    failed: 'No se pudo analizar el estudio.'
  },

  lowConcordance:
    'En los últimos 30 días, el {{percentage}}% de las interpretaciones de radiografías de tórax no coincidió con el diagnóstico médico. Tomala con cautela.',

  comparison: {
    generating: 'Generando comparación…',
    matches: 'Coincidencias',
    differences: 'Diferencias',
    additionalAiHypotheses: 'Hallazgos adicionales de la IA',
    none: 'Ninguna'
  },

  rating: {
    question: '¿Cómo calificás la concordancia?',
    matches: 'Coincide',
    partial: 'Coincide parcialmente',
    does_not_match: 'No coincide',
    commentLabel: 'Comentario (opcional)',
    recordedCommentLabel: 'Tu comentario',
    commentPlaceholder: 'Por ejemplo, qué viste distinto',
    saveAndNext: 'Guardar y seguir con la próxima radiografía',
    saveAndFinish: 'Guardar y volver a la agenda',
    saveError: 'No pudimos guardar la calificación. Probá de nuevo.',
    recorded: 'Calificaste esta interpretación el {{date}} a las {{time}}.',
    noComment: 'Sin comentario',
    backToAgenda: 'Volver a la agenda'
  }
} as const;

export default doctorAiAnalysis;

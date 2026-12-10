const doctorDiagnosis = {
  back: 'Volver al resumen',

  title: 'Diagnóstico de {{patient}}',

  meta: 'Turno {{time}} · {{specialty}}',

  metaWithoutSpecialty: 'Turno {{time}}',

  loadError: 'No pudimos cargar el diagnóstico. Probá de nuevo en un momento.',

  code: {
    label: 'Diagnóstico presuntivo',
    placeholder: 'Buscá por nombre o código CIE-10',
    option: '{{code}} {{description}}',
    searching: 'Buscando…',
    noResults: 'No encontramos diagnósticos con ese texto.',
    searchError: 'No pudimos buscar en el catálogo CIE-10.',
    pickRequired: 'Elegí un diagnóstico de la lista.'
  },

  note: {
    label: 'Nota (opcional)',
    placeholder: 'Agregá lo que quieras dejar registrado junto al diagnóstico'
  },

  findings: {
    title: 'Hallazgos en los estudios',
    label: 'Hallazgos: {{type}}',
    studyDate: 'Estudio del {{date}}',
    placeholder: 'Describí lo que ves en el estudio'
  },

  saveDraft: 'Guardar borrador',

  draftSaved: 'Borrador guardado',

  confirm: 'Confirmar diagnóstico',

  sealHint: 'Al confirmar, el diagnóstico queda sellado con fecha y hora y no se puede modificar.',

  confirmDialog: {
    title: '¿Confirmar el diagnóstico?',
    message: 'Queda sellado con fecha y hora y no se puede modificar.',
    missingChestXrayFindings:
      'No cargaste hallazgos de la radiografía; la comparación con la IA va a ser menos útil.',
    cancel: 'Seguir editando',
    accept: 'Confirmar y sellar'
  },

  leaveDialog: {
    title: 'Tenés cambios sin guardar',
    message: 'Si salís ahora, se pierden los cambios que no guardaste en el borrador.',
    stay: 'Seguir editando',
    leave: 'Salir sin guardar'
  },

  aiLocked: {
    title: 'Análisis IA bloqueado',
    body: 'La interpretación de MedGemma ya está lista, pero se muestra recién cuando confirmes tu diagnóstico. Así tu criterio no se ve influido por el modelo.'
  },

  sealed: {
    stamp: 'Diagnóstico sellado el {{date}} a las {{time}}',
    readOnly: 'Ya no se puede modificar.',
    noteLabel: 'Nota',
    noNote: 'Sin nota',
    noFindings: 'Sin hallazgos cargados',
    viewAiAnalysis: 'Ver análisis IA'
  }
} as const;

export default doctorDiagnosis;

const studies = {
  headerTitle: 'Estudios previos',

  back: 'Volver',

  title: '¿Tenés estudios recientes?',

  intro: 'Subí radiografías, análisis o informes de los últimos meses. Una foto clara del estudio alcanza.',

  pick: 'Sacar foto o elegir archivo',

  pickHint: 'JPG, PNG o PDF, hasta 20 MB',

  takePhoto: 'Sacar foto',

  choosePhoto: 'Elegir de la galería',

  chooseFile: 'Elegir archivo',

  cancel: 'Cancelar',

  attached: 'Adjuntados',

  typeLabel: 'Tipo de estudio del próximo archivo',

  dateLabel: 'Fecha del estudio (DD/MM/AAAA)',

  types: {
    chestXray: 'Radiografía de tórax',
    otherXray: 'Otra radiografía',
    labAnalysis: 'Análisis de laboratorio',
    otherReport: 'Otro informe'
  },

  takenOn: 'Realizada el {{date}} · {{format}}, {{size}}',

  uploaded: 'Subida y protegida',

  uploading: 'Subiendo… {{percent}} %',

  remove: 'Quitar estudio',

  removeQuestion: '¿Quitar este estudio?',

  confirmRemove: 'Quitar',

  keep: 'Cancelar',

  invalidDate: 'Escribí la fecha del estudio como DD/MM/AAAA.',

  limitReached: 'Ya adjuntaste 5 estudios, que es el máximo para este turno.',

  loadError: 'No pudimos cargar tus estudios. Probá de nuevo en un rato.',

  permissionDenied: 'Para sacar una foto, permití el acceso a la cámara en la configuración.',

  done: 'Listo'
} as const;

export default studies;

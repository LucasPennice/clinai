const conversation = {
  title: 'Pre-consulta · {{specialty}}',

  titleWithoutSpecialty: 'Pre-consulta',

  autosave: 'Se guarda sola: podés seguir después',

  progress: 'Pregunta {{current}} de {{total}} aprox.',

  back: 'Volver',

  aiCaption: 'Pregunta generada por el asistente con IA',

  typing: 'escribiendo…',

  inputLabel: 'Tu respuesta',

  inputPlaceholder: 'Escribí tu respuesta',

  inputDisabled: 'Elegí una opción',

  send: 'Enviar',

  attach: 'Adjuntar estudio',

  done: 'Listo',

  pendingTitle: 'No pudimos generar la siguiente pregunta',

  retry: 'Reintentar',

  skip: 'Seguir con la próxima pregunta',

  closed:
    'La pre-consulta se cerró porque ya empezó tu turno. Podés leer tus respuestas, pero no sumar nuevas.',

  openSummary: 'Revisar el resumen',

  loadError: 'No pudimos cargar la conversación. Probá de nuevo en un rato.'
} as const;

export default conversation;

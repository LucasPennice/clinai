const consent = {
  version: '2026-12',

  headerTitle: 'Pre-consulta',

  back: 'Volver',

  title: 'Antes de empezar',

  intro:
    'Te vamos a hacer algunas preguntas sobre el motivo de tu turno para que tu médico llegue preparado a la consulta. Te lleva unos 5 minutos y podés pausar y seguir cuando quieras.',

  aiTitle: 'Cómo usamos la inteligencia artificial',

  aiFollowUp:
    'Si tu respuesta no entra en las opciones, una inteligencia artificial (Claude, de Anthropic) te hace una pregunta más para entenderte mejor. Antes de enviarle cualquier texto, quitamos tu nombre, DNI, datos de contacto y fechas exactas. Ese procesamiento se hace en servidores fuera de Argentina.',

  aiSummary:
    'Con tus respuestas y tus antecedentes armamos un resumen. Lo vas a poder revisar y corregir antes de que lo vea tu médico.',

  aiImaging:
    'Si adjuntás una radiografía de tórax, otro modelo de inteligencia artificial (MedGemma) la analiza. Tu médico ve ese análisis recién después de registrar su propio diagnóstico.',

  aiDecisions:
    'La inteligencia artificial no diagnostica ni indica tratamientos. Las decisiones las toma siempre tu médico.',

  dataTitle: 'Tus datos',

  dataBody:
    'Se guardan cifrados y solo los ven los profesionales que te atienden. Podés ejercer tus derechos de acceso, rectificación y supresión según la Ley 25.326.',

  rejectTitle: 'Si no aceptás',

  rejectBody:
    'Tu turno sigue igual y te atendemos de la forma habitual. Esta decisión vale para este turno y no se puede cambiar después.',

  emergency:
    'Si en algún momento tenés un síntoma grave, no esperes al turno: andá a una guardia o llamá al 107.',

  accept: 'Acepto y empiezo',

  reject: 'No acepto',

  confirmRejectTitle: '¿Seguro que no aceptás?',

  confirmRejectBody:
    'Es definitivo para este turno. No vas a poder completar la pre-consulta después, y te atendemos de la forma habitual.',

  confirmReject: 'Sí, no acepto',

  cancelReject: 'Volver'
} as const;

export default consent;

const errors = {
  unauthorized: 'Tu sesión no es válida. Volvé a iniciar sesión.',

  forbidden: 'No tenés permiso para ver esto.',

  notFound: 'No encontramos lo que buscabas.',

  badRequest: 'Revisá los datos e intentá de nuevo.',

  schemaError: 'Hay datos con errores. Revisalos e intentá de nuevo.',

  conflict: 'Esto ya fue registrado o cambió mientras lo editabas.',

  internalError: 'Algo salió mal. Intentá de nuevo en unos minutos.',

  serviceUnavailable:
    'El servicio no está disponible en este momento. Intentá de nuevo en un rato.',

  unknownError: 'Ocurrió un error inesperado. Intentá de nuevo.',

  networkError: 'No hay conexión a internet. Revisá tu red.',

  requestCanceled: 'Se canceló la solicitud.',

  invalidCredentials: 'El email o la contraseña no son correctos.',

  accountTemporarilyBlocked: 'Tu cuenta está bloqueada temporalmente. Intentá más tarde.',

  sessionExpired: 'Tu sesión venció. Volvé a iniciar sesión.',

  platformNotAllowed: 'Ingresá desde la web.',

  appointmentNotOwned: 'No tenés acceso a este turno.',

  preConsultationNotOwned: 'No tenés acceso a esta pre-consulta.',

  preConsultationNotEnabled:
    'Vas a poder completar la pre-consulta desde 24 horas antes del turno.',

  preConsultationClosed: 'Tu turno ya empezó, así que la pre-consulta está cerrada.',

  aiConsentAlreadyDecided: 'Ya decidiste sobre el uso de IA para este turno.',

  aiConsentRequired: 'Para responder, primero aceptá el uso de IA para este turno.',

  invalidAnswerForNode:
    'Esa respuesta no corresponde a esta pregunta. Revisala e intentá de nuevo.',

  followUpLimitReached:
    'Ya respondiste las preguntas extra sobre este tema. Seguimos con la próxima.',

  noPendingFollowUp: 'No hay ninguna pregunta pendiente para reintentar.',

  summaryCorrectionLimitReached:
    'Ya usaste todas las correcciones. Si algo más no está bien, contáselo a tu médico en la consulta.',

  summaryNotReady: 'Tu resumen todavía se está preparando. Probá de nuevo en unos segundos.',

  summaryAlreadyConfirmed: 'Ya confirmaste tu resumen y se lo enviamos a tu médico.',

  studyFormatNotAccepted: 'Ese formato no se puede adjuntar. Subí una foto JPG o PNG, o un PDF.',

  studyFileTooLarge: 'El archivo pesa más de 20 MB. Probá con uno más liviano.',

  studyLimitReached: 'Ya adjuntaste 5 estudios, que es el máximo para este turno.',

  studyDateInFuture: 'La fecha del estudio no puede ser posterior a hoy.',

  studyRemoved: 'El paciente eliminó este estudio y ya no está disponible.',

  diagnosisSealed: 'El diagnóstico ya está sellado y no se puede modificar.',

  diagnosisBeforeAppointmentDay: 'Podés registrar el diagnóstico desde el día del turno.',

  icd10CodeNotFound: 'Ese código no está en el catálogo CIE-10. Elegí uno de la lista.',

  aiInterpretationNotReady:
    'La interpretación de este estudio todavía no está lista, así que no se puede calificar.',

  aiInterpretationLocked: 'El análisis IA se habilita cuando confirmás tu diagnóstico.',

  concordanceAlreadyEvaluated:
    'Ya registraste la concordancia de este estudio y no se puede cambiar.',

  indicatorFilterNotAllowed: 'Solo el administrador puede filtrar los indicadores por médico o especialidad.'
} as const;

export default errors;

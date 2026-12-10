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

  appointmentNotOwned: 'No tenés acceso a este turno.'
} as const;

export default errors;

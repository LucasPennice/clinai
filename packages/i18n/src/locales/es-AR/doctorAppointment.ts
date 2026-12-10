const doctorAppointment = {
  back: 'Volver a la agenda',

  title: 'Ficha del turno',

  when: '{{date}} · {{time}}',

  loadError: 'No pudimos cargar el turno. Probá de nuevo en un momento.'
} as const;

export default doctorAppointment;

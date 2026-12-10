import { appointmentEventRepository } from './appointmentEvent.repository.ts';
import type { NewAppointmentEvent } from './types.ts';

const record = async (event: NewAppointmentEvent) => {
  const isNew = await appointmentEventRepository.insertIfNew(event);
  const stored = await appointmentEventRepository.findByEventId(event.eventId);

  return { isNew, stored };
};

export const appointmentEventService = {
  record,
  findById: appointmentEventRepository.findById,
  markProcessed: appointmentEventRepository.markProcessed
};

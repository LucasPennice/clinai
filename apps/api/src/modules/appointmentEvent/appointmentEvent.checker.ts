import type { StoredAppointmentEvent } from './types.ts';

const isPending = (event: StoredAppointmentEvent | null): event is StoredAppointmentEvent =>
  event !== null && event.processedAt === null;

export const appointmentEventChecker = { isPending };

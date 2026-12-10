import type { appointmentEvents } from '@backend/schema/index.ts';

export type StoredAppointmentEvent = typeof appointmentEvents.$inferSelect;

export type NewAppointmentEvent = Omit<
  typeof appointmentEvents.$inferInsert,
  'id' | 'receivedAt' | 'processedAt' | 'outcome'
>;

export type AppointmentEventOutcome = NonNullable<StoredAppointmentEvent['outcome']>;

import { eq } from 'drizzle-orm';
import { db, type Transaction } from '@backend/infra/db.ts';
import { appointmentEvents } from '@backend/schema/index.ts';
import type {
  AppointmentEventOutcome,
  NewAppointmentEvent,
  StoredAppointmentEvent
} from './types.ts';

const insertIfNew = async (event: NewAppointmentEvent) => {
  const inserted = await db
    .insert(appointmentEvents)
    .values(event)
    .onConflictDoNothing({ target: appointmentEvents.eventId })
    .returning({ id: appointmentEvents.id });

  return inserted.length === 1;
};

const findByEventId = async (eventId: string): Promise<StoredAppointmentEvent | null> => {
  const [row] = await db
    .select()
    .from(appointmentEvents)
    .where(eq(appointmentEvents.eventId, eventId));

  return row ?? null;
};

const findById = async (id: string): Promise<StoredAppointmentEvent | null> => {
  const [row] = await db.select().from(appointmentEvents).where(eq(appointmentEvents.id, id));

  return row ?? null;
};

const markProcessed = async (
  id: string,
  outcome: AppointmentEventOutcome,
  at: Date,
  transaction: Transaction | typeof db = db
) => {
  await transaction
    .update(appointmentEvents)
    .set({ processedAt: at, outcome })
    .where(eq(appointmentEvents.id, id));
};

export const appointmentEventRepository = { insertIfNew, findByEventId, findById, markProcessed };

import { eq } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { Appointment } from '@clinai/domain';
import { db } from '@backend/infra/db.ts';
import { appointments, doctors, patients, users } from '@backend/schema/index.ts';
import type { AppointmentDetailRow } from './types.ts';

const patientUsers = alias(users, 'patient_users');
const doctorUsers = alias(users, 'doctor_users');

const findDetailById = async (
  appointmentId: Appointment['id']
): Promise<AppointmentDetailRow | null> => {
  const [row] = await db
    .select({
      id: appointments.id,
      externalId: appointments.externalId,
      patientId: appointments.patientId,
      doctorId: appointments.doctorId,
      specialtyId: appointments.specialtyId,
      startsAt: appointments.startsAt,
      status: appointments.status,
      attentionStartedAt: appointments.attentionStartedAt,
      attentionEndedAt: appointments.attentionEndedAt,
      patientFirstName: patientUsers.firstName,
      patientLastName: patientUsers.lastName,
      doctorFirstName: doctorUsers.firstName,
      doctorLastName: doctorUsers.lastName
    })
    .from(appointments)
    .innerJoin(patients, eq(patients.id, appointments.patientId))
    .innerJoin(patientUsers, eq(patientUsers.id, patients.userId))
    .innerJoin(doctors, eq(doctors.id, appointments.doctorId))
    .innerJoin(doctorUsers, eq(doctorUsers.id, doctors.userId))
    .where(eq(appointments.id, appointmentId));

  return row ?? null;
};

export const appointmentRepository = { findDetailById };

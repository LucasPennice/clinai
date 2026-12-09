import { and, asc, eq, lt, sql, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { type Appointment, AppointmentStatus, type Doctor } from '@clinai/domain';
import { db, type Transaction } from '@backend/infra/db.ts';
import {
  appointments,
  doctors,
  patients,
  preConsultations,
  specialties,
  users
} from '@backend/schema/index.ts';
import type {
  AppointmentDetailRow,
  AppointmentOwners,
  ExternalAppointmentReferences,
  ExternalAppointmentSnapshot
} from './types.ts';

const patientUsers = alias(users, 'patient_users');
const doctorUsers = alias(users, 'doctor_users');

const selectDetails = (where: SQL | undefined) =>
  db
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
      doctorLastName: doctorUsers.lastName,
      preConsultationId: preConsultations.id,
      preConsultationStatus: preConsultations.status
    })
    .from(appointments)
    .innerJoin(patients, eq(patients.id, appointments.patientId))
    .innerJoin(patientUsers, eq(patientUsers.id, patients.userId))
    .innerJoin(doctors, eq(doctors.id, appointments.doctorId))
    .innerJoin(doctorUsers, eq(doctorUsers.id, doctors.userId))
    .leftJoin(preConsultations, eq(preConsultations.appointmentId, appointments.id))
    .where(where);

const findDetailById = async (
  appointmentId: Appointment['id']
): Promise<AppointmentDetailRow | null> => {
  const [row] = await selectDetails(eq(appointments.id, appointmentId));

  return row ?? null;
};

const listDetailsByDoctor = (doctorId: Doctor['id']): Promise<AppointmentDetailRow[]> =>
  selectDetails(eq(appointments.doctorId, doctorId)).orderBy(asc(appointments.startsAt));

const findOwners = async (
  references: ExternalAppointmentReferences
): Promise<AppointmentOwners | null> => {
  const [[patient], [doctor], [specialty]] = await Promise.all([
    db
      .select({ id: patients.id })
      .from(patients)
      .where(eq(patients.hceId, references.patientHceId)),
    db
      .select({ id: doctors.id })
      .from(doctors)
      .where(eq(doctors.externalId, references.doctorExternalId)),
    db
      .select({ id: specialties.id })
      .from(specialties)
      .where(eq(specialties.slug, references.specialtySlug))
  ]);

  if (!patient || !doctor || !specialty) return null;

  return { patientId: patient.id, doctorId: doctor.id, specialtyId: specialty.id };
};

const applyExternalSnapshot = async (
  snapshot: ExternalAppointmentSnapshot,
  transaction: Transaction
): Promise<Appointment['id'] | null> => {
  const [applied] = await transaction
    .insert(appointments)
    .values(snapshot)
    .onConflictDoUpdate({
      target: appointments.externalId,
      set: {
        startsAt: sql`excluded.starts_at`,
        status: sql`excluded.status`,
        externalUpdatedAt: sql`excluded.external_updated_at`
      },
      setWhere: and(
        eq(appointments.status, AppointmentStatus.Scheduled),
        lt(appointments.externalUpdatedAt, sql`excluded.external_updated_at`)
      )
    })
    .returning({ id: appointments.id });

  return applied?.id ?? null;
};

export const appointmentRepository = {
  findDetailById,
  listDetailsByDoctor,
  findOwners,
  applyExternalSnapshot
};

import { and, asc, eq, gte, inArray, lt, ne, or, sql, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { type Appointment, AppointmentStatus, type Doctor } from '@clinai/domain';
import { db, type Transaction } from '@backend/infra/db.ts';
import {
  appointments,
  doctors,
  patients,
  preConsultationSummaries,
  preConsultations,
  specialties,
  users
} from '@backend/schema/index.ts';
import type {
  AgendaRow,
  RecordRow,
  AppointmentDetailRow,
  ClinicDayRange,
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

const findRecordRow = async (appointmentId: Appointment['id']): Promise<RecordRow | null> => {
  const [row] = await db
    .select({
      appointmentId: appointments.id,
      doctorId: appointments.doctorId,
      patientId: appointments.patientId,
      startsAt: appointments.startsAt,
      status: appointments.status,
      patientFirstName: patientUsers.firstName,
      patientLastName: patientUsers.lastName,
      patientBirthDate: patients.birthDate,
      patientSex: patients.sex,
      patientHceId: patients.hceId,
      preConsultationId: preConsultations.id,
      preConsultationStatus: preConsultations.status,
      isUrgent: preConsultations.isUrgent,
      urgencySource: preConsultations.urgencySource,
      aiConsentDecidedAt: preConsultations.aiConsentDecidedAt,
      summaryStatus: preConsultationSummaries.status
    })
    .from(appointments)
    .innerJoin(patients, eq(patients.id, appointments.patientId))
    .innerJoin(patientUsers, eq(patientUsers.id, patients.userId))
    .leftJoin(preConsultations, eq(preConsultations.appointmentId, appointments.id))
    .leftJoin(
      preConsultationSummaries,
      eq(preConsultationSummaries.preConsultationId, preConsultations.id)
    )
    .where(eq(appointments.id, appointmentId));

  return row ?? null;
};

const markRecordOpened = async (appointmentId: Appointment['id'], at: Date) => {
  const [row] = await db
    .update(appointments)
    .set({
      recordFirstOpenedAt: sql`coalesce(${appointments.recordFirstOpenedAt}, ${sql.param(at, appointments.recordFirstOpenedAt)})`
    })
    .where(eq(appointments.id, appointmentId))
    .returning({ firstOpenedAt: appointments.recordFirstOpenedAt });

  return row?.firstOpenedAt ?? at;
};

const listAgendaRows = (doctorId: Doctor['id'], day: ClinicDayRange): Promise<AgendaRow[]> =>
  db
    .select({
      appointmentId: appointments.id,
      startsAt: appointments.startsAt,
      status: appointments.status,
      attentionStartedAt: appointments.attentionStartedAt,
      attentionEndedAt: appointments.attentionEndedAt,
      patientFirstName: patientUsers.firstName,
      patientLastName: patientUsers.lastName,
      patientBirthDate: patients.birthDate,
      preConsultationId: preConsultations.id,
      preConsultationStatus: preConsultations.status,
      isUrgent: preConsultations.isUrgent,
      urgencySource: preConsultations.urgencySource,
      summaryStatus: preConsultationSummaries.status
    })
    .from(appointments)
    .innerJoin(patients, eq(patients.id, appointments.patientId))
    .innerJoin(patientUsers, eq(patientUsers.id, patients.userId))
    .leftJoin(preConsultations, eq(preConsultations.appointmentId, appointments.id))
    .leftJoin(
      preConsultationSummaries,
      eq(preConsultationSummaries.preConsultationId, preConsultations.id)
    )
    .where(
      and(
        eq(appointments.doctorId, doctorId),
        ne(appointments.status, AppointmentStatus.Cancelled),
        gte(appointments.startsAt, day.from),
        lt(appointments.startsAt, day.to)
      )
    )
    .orderBy(asc(appointments.startsAt));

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
        attentionStartedAt: sql`excluded.attention_started_at`,
        attentionEndedAt: sql`excluded.attention_ended_at`,
        externalUpdatedAt: sql`excluded.external_updated_at`
      },
      setWhere: and(
        lt(appointments.externalUpdatedAt, sql`excluded.external_updated_at`),
        or(
          eq(appointments.status, AppointmentStatus.Scheduled),
          and(
            eq(appointments.status, AppointmentStatus.InProgress),
            inArray(sql`excluded.status`, [
              AppointmentStatus.InProgress,
              AppointmentStatus.Attended
            ])
          )
        )
      )
    })
    .returning({ id: appointments.id });

  return applied?.id ?? null;
};

export const appointmentRepository = {
  listAgendaRows,
  findDetailById,
  findRecordRow,
  markRecordOpened,
  findOwners,
  applyExternalSnapshot
};

import { AppointmentStatus, DiagnosisStatus, UserStatus } from '@clinai/domain';
import { and, asc, eq, gte, inArray, lt, ne, type SQL, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { db } from '@backend/infra/db.ts';
import {
  aiImageInterpretations,
  aiUsage,
  appointments,
  concordanceEvaluations,
  diagnoses,
  doctors,
  icd10Codes,
  patients,
  preConsultations,
  preConsultationSummaries,
  sampleDataSets,
  specialties,
  users
} from '@backend/schema/index.ts';
import type {
  IndicatorAppointmentRow,
  IndicatorEvaluationRow,
  IndicatorScope,
  IndicatorWindow
} from './types.ts';

const doctorUsers = alias(users, 'doctor_users');
const patientUsers = alias(users, 'patient_users');

const scopeConditions = (scope: IndicatorScope, window: IndicatorWindow): SQL[] => [
  ne(appointments.status, AppointmentStatus.Cancelled),
  gte(appointments.startsAt, window.startsFrom),
  lt(appointments.startsAt, window.startsBefore),
  ...(scope.doctorId ? [eq(appointments.doctorId, scope.doctorId)] : []),
  ...(scope.specialtyId ? [eq(appointments.specialtyId, scope.specialtyId)] : [])
];

const people = {
  doctor: { firstName: doctorUsers.firstName, lastName: doctorUsers.lastName },
  patient: { firstName: patientUsers.firstName, lastName: patientUsers.lastName }
};

const listAppointments = async (
  scope: IndicatorScope,
  window: IndicatorWindow
): Promise<IndicatorAppointmentRow[]> => {
  const costs = db
    .select({
      preConsultationId: aiUsage.preConsultationId,
      totalMicroUsd: sql<string>`round(sum(${aiUsage.costUsd}) * 1000000)`.as('total_micro_usd')
    })
    .from(aiUsage)
    .groupBy(aiUsage.preConsultationId)
    .as('costs');

  const rows = await db
    .select({
      appointmentId: appointments.id,
      startsAt: appointments.startsAt,
      doctorId: appointments.doctorId,
      ...people,
      specialtyName: specialties.name,
      preConsultationStatus: preConsultations.status,
      isUrgent: sql<boolean>`coalesce(${preConsultations.isUrgent}, false)`,
      urgencySource: preConsultations.urgencySource,
      aiConsentAccepted: preConsultations.aiConsentAccepted,
      aiConsentDecidedAt: preConsultations.aiConsentDecidedAt,
      completedAt: preConsultations.completedAt,
      summaryStatus: preConsultationSummaries.status,
      summaryConfirmedAt: preConsultationSummaries.confirmedByPatientAt,
      attentionStartedAt: appointments.attentionStartedAt,
      attentionEndedAt: appointments.attentionEndedAt,
      recordFirstOpenedAt: appointments.recordFirstOpenedAt,
      sealedAt: sql<Date | null>`case when ${diagnoses.status} = ${DiagnosisStatus.Sealed} then ${diagnoses.sealedAt} end`.mapWith(
        diagnoses.sealedAt
      ),
      aiCostMicroUsd: sql<number>`coalesce(${costs.totalMicroUsd}, 0)`.mapWith(Number)
    })
    .from(appointments)
    .innerJoin(doctors, eq(doctors.id, appointments.doctorId))
    .innerJoin(doctorUsers, eq(doctorUsers.id, doctors.userId))
    .innerJoin(patients, eq(patients.id, appointments.patientId))
    .innerJoin(patientUsers, eq(patientUsers.id, patients.userId))
    .innerJoin(specialties, eq(specialties.id, appointments.specialtyId))
    .leftJoin(preConsultations, eq(preConsultations.appointmentId, appointments.id))
    .leftJoin(
      preConsultationSummaries,
      eq(preConsultationSummaries.preConsultationId, preConsultations.id)
    )
    .leftJoin(diagnoses, eq(diagnoses.appointmentId, appointments.id))
    .leftJoin(costs, eq(costs.preConsultationId, preConsultations.id))
    .where(and(...scopeConditions(scope, window)))
    .orderBy(asc(appointments.startsAt), asc(appointments.id));

  return rows;
};

const selectEvaluations = (scope: IndicatorScope, window: IndicatorWindow) =>
  db
    .select({
      startsAt: appointments.startsAt,
      doctorId: appointments.doctorId,
      ...people,
      rating: concordanceEvaluations.rating,
      comment: concordanceEvaluations.comment,
      icd10Code: diagnoses.icd10Code,
      interpretation: aiImageInterpretations.interpretation,
      evaluatedAt: concordanceEvaluations.createdAt
    })
    .from(concordanceEvaluations)
    .innerJoin(diagnoses, eq(diagnoses.id, concordanceEvaluations.diagnosisId))
    .innerJoin(appointments, eq(appointments.id, diagnoses.appointmentId))
    .innerJoin(
      aiImageInterpretations,
      eq(aiImageInterpretations.id, concordanceEvaluations.aiImageInterpretationId)
    )
    .innerJoin(doctors, eq(doctors.id, appointments.doctorId))
    .innerJoin(doctorUsers, eq(doctorUsers.id, doctors.userId))
    .innerJoin(patients, eq(patients.id, appointments.patientId))
    .innerJoin(patientUsers, eq(patientUsers.id, patients.userId))
    .where(and(...scopeConditions(scope, window)))
    .orderBy(asc(appointments.startsAt), asc(concordanceEvaluations.id));

const listIcd10Descriptions = async (codes: string[]) =>
  codes.length === 0
    ? new Map<string, string>()
    : new Map(
        (
          await db
            .select({ code: icd10Codes.code, description: icd10Codes.description })
            .from(icd10Codes)
            .where(inArray(icd10Codes.code, codes))
        ).map((row) => [row.code, row.description])
      );

const listEvaluations = async (
  scope: IndicatorScope,
  window: IndicatorWindow
): Promise<IndicatorEvaluationRow[]> => {
  const rows = await selectEvaluations(scope, window);
  const descriptions = await listIcd10Descriptions([...new Set(rows.map((row) => row.icd10Code))]);

  return rows.map((row) => ({
    ...row,
    icd10Description: descriptions.get(row.icd10Code) ?? null
  }));
};

const hasSampleData = async () => {
  const [row] = await db.select({ id: sampleDataSets.id }).from(sampleDataSets).limit(1);

  return Boolean(row);
};

const listDoctors = () =>
  db
    .select({ id: doctors.id, firstName: users.firstName, lastName: users.lastName })
    .from(doctors)
    .innerJoin(users, eq(users.id, doctors.userId))
    .where(eq(users.status, UserStatus.Active))
    .orderBy(asc(doctors.licenseNumber));

const listSpecialties = () =>
  db
    .select({ id: specialties.id, name: specialties.name })
    .from(specialties)
    .orderBy(asc(specialties.name));

export const indicatorsRepository = {
  listAppointments,
  listEvaluations,
  hasSampleData,
  listDoctors,
  listSpecialties
};

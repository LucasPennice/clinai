import { and, asc, desc, eq, gt, isNull, sql, type SQL } from 'drizzle-orm';
import {
  type Appointment,
  AppointmentStatus,
  type Patient,
  type PreConsultation,
  PreConsultationStatus,
  QuestionTreeStatus,
  UrgencySource,
  type Specialty
} from '@clinai/domain';
import { db, type Transaction } from '@backend/infra/db.ts';
import {
  appointments,
  doctors,
  preConsultationSummaries,
  preConsultations,
  questionTrees,
  specialties,
  users
} from '@backend/schema/index.ts';
import type {
  ConsentDecision,
  ConsentTargetRow,
  ConversationTargetRow,
  DecidedConsent,
  PatientPreConsultationRow
} from './types.ts';

const latestPublishedTree = (specialtyId: Specialty['id'], executor: Transaction) =>
  executor
    .select({ id: questionTrees.id })
    .from(questionTrees)
    .where(
      and(
        eq(questionTrees.specialtyId, specialtyId),
        eq(questionTrees.status, QuestionTreeStatus.Published)
      )
    )
    .orderBy(desc(questionTrees.version))
    .limit(1);

const createIfMissing = async (
  appointmentId: Appointment['id'],
  specialtyId: Specialty['id'],
  transaction: Transaction
) => {
  await transaction
    .insert(preConsultations)
    .values({
      appointmentId,
      questionTreeId: sql`(${latestPublishedTree(specialtyId, transaction)})`
    })
    .onConflictDoNothing({ target: preConsultations.appointmentId });
};

const selectPatientRows = (where: SQL | undefined) =>
  db
    .select({
      id: preConsultations.id,
      appointmentId: appointments.id,
      startsAt: appointments.startsAt,
      appointmentStatus: appointments.status,
      doctorFirstName: users.firstName,
      doctorLastName: users.lastName,
      specialtyName: specialties.name,
      status: preConsultations.status,
      isUrgent: preConsultations.isUrgent,
      summaryStatus: preConsultationSummaries.status
    })
    .from(preConsultations)
    .innerJoin(appointments, eq(appointments.id, preConsultations.appointmentId))
    .leftJoin(
      preConsultationSummaries,
      eq(preConsultationSummaries.preConsultationId, preConsultations.id)
    )
    .innerJoin(doctors, eq(doctors.id, appointments.doctorId))
    .innerJoin(users, eq(users.id, doctors.userId))
    .innerJoin(specialties, eq(specialties.id, appointments.specialtyId))
    .where(where);

const listUpcomingForPatient = (
  patientId: Patient['id'],
  at: Date
): Promise<PatientPreConsultationRow[]> =>
  selectPatientRows(
    and(
      eq(appointments.patientId, patientId),
      eq(appointments.status, AppointmentStatus.Scheduled),
      gt(appointments.startsAt, at)
    )
  ).orderBy(asc(appointments.startsAt));

const findPatientRowById = async (
  preConsultationId: PreConsultation['id']
): Promise<PatientPreConsultationRow | null> => {
  const [row] = await selectPatientRows(eq(preConsultations.id, preConsultationId));

  return row ?? null;
};

const findConsentTarget = async (
  preConsultationId: PreConsultation['id']
): Promise<ConsentTargetRow | null> => {
  const [row] = await db
    .select({
      id: preConsultations.id,
      patientId: appointments.patientId,
      specialtyId: appointments.specialtyId,
      appointmentStatus: appointments.status,
      startsAt: appointments.startsAt,
      aiConsentDecidedAt: preConsultations.aiConsentDecidedAt,
      aiConsentRequestId: preConsultations.aiConsentRequestId
    })
    .from(preConsultations)
    .innerJoin(appointments, eq(appointments.id, preConsultations.appointmentId))
    .where(eq(preConsultations.id, preConsultationId));

  return row ?? null;
};

const decisionValues = (decision: ConsentDecision, transaction: Transaction) => {
  const shared = {
    aiConsentAccepted: decision.accepted,
    aiConsentDecidedAt: decision.decidedAt,
    aiConsentRequestId: decision.requestId,
    aiConsentTextVersion: decision.textVersion
  };

  if (!decision.accepted) return { ...shared, status: PreConsultationStatus.Rejected };

  return {
    ...shared,
    status: PreConsultationStatus.InProgress,
    startedAt: decision.decidedAt,
    questionTreeId: sql`coalesce(${preConsultations.questionTreeId}, (${latestPublishedTree(decision.specialtyId, transaction)}))`
  };
};

const decideConsent = async (
  decision: ConsentDecision,
  transaction: Transaction
): Promise<DecidedConsent | null> => {
  const [decided] = await transaction
    .update(preConsultations)
    .set(decisionValues(decision, transaction))
    .where(
      and(
        eq(preConsultations.id, decision.preConsultationId),
        isNull(preConsultations.aiConsentDecidedAt)
      )
    )
    .returning({ id: preConsultations.id, questionTreeId: preConsultations.questionTreeId });

  return decided ?? null;
};

const findConversationTarget = async (
  preConsultationId: PreConsultation['id']
): Promise<ConversationTargetRow | null> => {
  const [row] = await db
    .select({
      id: preConsultations.id,
      patientId: appointments.patientId,
      questionTreeId: preConsultations.questionTreeId,
      isUrgent: preConsultations.isUrgent,
      aiConsentAccepted: preConsultations.aiConsentAccepted,
      appointmentStatus: appointments.status,
      startsAt: appointments.startsAt
    })
    .from(preConsultations)
    .innerJoin(appointments, eq(appointments.id, preConsultations.appointmentId))
    .where(eq(preConsultations.id, preConsultationId));

  return row ?? null;
};

const markUrgent = async (
  preConsultationId: PreConsultation['id'],
  source: UrgencySource,
  transaction: Transaction
) => {
  await transaction
    .update(preConsultations)
    .set({ isUrgent: true, urgencySource: source })
    .where(and(eq(preConsultations.id, preConsultationId), eq(preConsultations.isUrgent, false)));
};

const complete = async (
  preConsultationId: PreConsultation['id'],
  at: Date,
  transaction: Transaction
) => {
  await transaction
    .update(preConsultations)
    .set({ status: PreConsultationStatus.Completed, completedAt: at })
    .where(
      and(
        eq(preConsultations.id, preConsultationId),
        eq(preConsultations.status, PreConsultationStatus.InProgress)
      )
    );
};

export const preConsultationRepository = {
  complete,
  findConversationTarget,
  markUrgent,
  createIfMissing,
  listUpcomingForPatient,
  findPatientRowById,
  findConsentTarget,
  decideConsent
};

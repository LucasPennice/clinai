import {
  AiImageInterpretationStatus,
  AnamnesisMessageKind,
  AnamnesisMessageSender,
  DiagnosisStatus,
  DoctorAiComparisonStatus,
  PreConsultationStatus,
  PreConsultationSummaryStatus,
  QuestionNodeType,
  QuestionTreeStatus,
  StudyFormat,
  StudyType,
  UrgencySource,
  UserRole
} from '@clinai/domain';
import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import type { Transaction } from '@backend/infra/db.ts';
import { hashPassword } from '@backend/infra/passwordHash.ts';
import { objectKeyFor } from '@backend/infra/r2.ts';
import { closingNotice } from '@backend/utils/anamnesis/closingNotice.ts';
import { foldSearchText } from '@backend/utils/icd10/foldSearchText.ts';
import { urgentCareNotice } from '@backend/utils/anamnesis/urgentCareNotice.ts';
import {
  aiImageInterpretations,
  anamnesisMessages,
  appointments,
  attachedStudies,
  concordanceEvaluations,
  diagnoses,
  doctorAiComparisons,
  doctors,
  doctorSpecialties,
  icd10Codes,
  patients,
  preConsultations,
  preConsultationSummaries,
  preConsultationSummaryVersions,
  questionNodeOptions,
  summaryCorrections,
  questionNodes,
  questionTrees,
  specialties,
  users
} from '@backend/schema/index.ts';
import {
  ADMIN,
  COMPLETED_CORRECTIONS,
  COMPLETED_FIRST_DRAFT,
  COMPLETED_INTERPRETATION,
  COMPLETED_SUMMARY,
  CONCORDANCE_HISTORY,
  historicalAppointmentId,
  SEED_CHEST_XRAY_PNG,
  SEED_COMPARISON_CONTENT,
  SEED_HISTORICAL_DIAGNOSIS_CODE,
  type SeedConcordanceCase,
  type SeedConcordanceHistory,
  CONSENT_TEXT_VERSION,
  DOCTORS,
  LOCKOUT_ADMIN,
  PATIENTS,
  patientIdentity,
  SeedScenario,
  SPECIALTY,
  type SeedPatient
} from './seedData.ts';
import {
  MEDICAL_TREE,
  MEDICAL_TREE_INITIAL_NODE,
  type MedicalTreeNode,
  type MedicalTreeNodeKey,
  type MedicalTreeOption
} from './seedTree.ts';
import { ICD10_CATALOG } from './seedIcd10.ts';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const seedPassword = z.string().min(12).parse(process.env.SEED_PASSWORD);

export interface SeedUpload {
  key: string;
  content: Buffer;
}

interface SeedContext {
  transaction: Transaction;
  uploads: SeedUpload[];
  passwordHash: string;
  now: Date;
  specialtyId: string;
  treeId: string;
  nodeIds: Record<MedicalTreeNodeKey, string>;
  doctorIds: Record<string, string>;
}

type MessageInput = {
  sender: AnamnesisMessageSender;
  kind: AnamnesisMessageKind;
  text: string;
  node?: MedicalTreeNodeKey;
  alarmSource?: UrgencySource;
};

const insertUser = async (
  context: Pick<SeedContext, 'transaction' | 'passwordHash'>,
  user: { role: UserRole; firstName: string; lastName: string; email: string }
) => {
  const [row] = await context.transaction
    .insert(users)
    .values({ ...user, emailIndex: user.email, passwordHash: context.passwordHash })
    .returning({ id: users.id });

  return row!.id;
};

const treeNodeEntries = Object.entries(MEDICAL_TREE) as [MedicalTreeNodeKey, MedicalTreeNode][];

const optionsOf = (node: MedicalTreeNode): MedicalTreeOption[] =>
  node.type === QuestionNodeType.SingleChoice || node.type === QuestionNodeType.MultipleSelection
    ? node.options
    : [];

const nodeNextOf = (node: MedicalTreeNode) => ('next' in node ? node.next : null);

const insertTree = async (transaction: Transaction, specialtyId: string, authorId: string) => {
  const [tree] = await transaction
    .insert(questionTrees)
    .values({ specialtyId, version: 1, status: QuestionTreeStatus.Published, authorId })
    .returning({ id: questionTrees.id });
  const treeId = tree!.id;

  const insertedNodes = await transaction
    .insert(questionNodes)
    .values(
      treeNodeEntries.map(([key, node]) => ({
        treeId,
        key,
        text: node.text,
        type: node.type,
        isInitial: key === MEDICAL_TREE_INITIAL_NODE
      }))
    )
    .returning({ id: questionNodes.id, key: questionNodes.key });

  const nodeIds = Object.fromEntries(insertedNodes.map(({ key, id }) => [key, id])) as Record<
    MedicalTreeNodeKey,
    string
  >;
  const idOf = (key: MedicalTreeNodeKey | null) => (key ? nodeIds[key] : null);

  for (const [key, node] of treeNodeEntries) {
    await transaction
      .update(questionNodes)
      .set({ nextNodeId: idOf(nodeNextOf(node)) })
      .where(eq(questionNodes.id, nodeIds[key]));
  }

  await transaction.insert(questionNodeOptions).values(
    treeNodeEntries.flatMap(([key, node]) =>
      optionsOf(node).map((option, index) => ({
        nodeId: nodeIds[key],
        position: index + 1,
        text: option.text,
        nextNodeId: idOf(option.next ?? null),
        isAlarmSymptom: option.isAlarmSymptom ?? false,
        isExclusive: option.isExclusive ?? false,
        isOther: option.isOther ?? false
      }))
    )
  );

  return { treeId, nodeIds };
};

const ask = (node: MedicalTreeNodeKey): MessageInput => ({
  sender: AnamnesisMessageSender.Tree,
  kind: AnamnesisMessageKind.Question,
  text: MEDICAL_TREE[node].text,
  node
});

const answer = (node: MedicalTreeNodeKey, text: string): MessageInput => ({
  sender: AnamnesisMessageSender.Patient,
  kind: AnamnesisMessageKind.Answer,
  text,
  node
});

const askAndAnswer = (node: MedicalTreeNodeKey, text: string) => [ask(node), answer(node, text)];

const conversationFor = (scenario: SeedScenario): MessageInput[] => {
  if (scenario === SeedScenario.Completed) {
    return [
      ...askAndAnswer('N1', 'Fiebre, tos o síntomas respiratorios'),
      ...askAndAnswer('N5', 'Tos'),
      ...askAndAnswer('N3', 'De 1 a 7 días'),
      ...askAndAnswer('N4', '6'),
      ...askAndAnswer('N7', 'Ninguno'),
      ...askAndAnswer(
        'N8',
        'Enalapril 10 mg cada 12 horas e ibuprofeno 400 mg cuando lo necesito.'
      ),
      ...askAndAnswer('N9', 'Sí, a medicamentos'),
      ...askAndAnswer('N9b', 'A la penicilina. Me salen ronchas en todo el cuerpo.'),
      ...askAndAnswer('N11', 'Hipertensión'),
      ...askAndAnswer(
        'N12',
        'La tos es con flema y desde hace dos días tengo fiebre de hasta 38,5.'
      ),
      {
        sender: AnamnesisMessageSender.Tree,
        kind: AnamnesisMessageKind.ClosingNotice,
        text: closingNotice
      }
    ];
  }

  if (scenario === SeedScenario.Incomplete) {
    return [
      ...askAndAnswer('N1', 'Fiebre, tos o síntomas respiratorios'),
      ...askAndAnswer('N5', 'Tos'),
      ask('N3')
    ];
  }

  if (scenario === SeedScenario.Urgent) {
    return [
      ...askAndAnswer('N1', 'Dolor'),
      ...askAndAnswer('N2', 'Pecho'),
      ask('N2b'),
      { ...answer('N2b', 'Sí'), alarmSource: UrgencySource.Tree },
      {
        sender: AnamnesisMessageSender.Tree,
        kind: AnamnesisMessageKind.UrgentCareNotice,
        text: urgentCareNotice
      },
      ask('N3')
    ];
  }

  return [];
};

const preConsultationValues = (scenario: SeedScenario, now: Date) => {
  const startedAt = new Date(now.getTime() - HOUR_MS);
  const accepted = {
    aiConsentAccepted: true,
    aiConsentDecidedAt: startedAt,
    aiConsentTextVersion: CONSENT_TEXT_VERSION,
    startedAt
  };

  if (scenario === SeedScenario.Completed) {
    return { ...accepted, status: PreConsultationStatus.Completed, completedAt: now };
  }

  if (scenario === SeedScenario.Incomplete) {
    return { ...accepted, status: PreConsultationStatus.InProgress };
  }

  if (scenario === SeedScenario.Urgent) {
    return {
      ...accepted,
      status: PreConsultationStatus.InProgress,
      isUrgent: true,
      urgencySource: UrgencySource.Tree
    };
  }

  if (scenario === SeedScenario.ConsentRejected) {
    return {
      status: PreConsultationStatus.Rejected,
      aiConsentAccepted: false,
      aiConsentDecidedAt: startedAt,
      aiConsentTextVersion: CONSENT_TEXT_VERSION
    };
  }

  return { status: PreConsultationStatus.NotStarted };
};

const insertSeedStudy = async (
  context: SeedContext,
  preConsultationId: string,
  status: AiImageInterpretationStatus,
  at: Date = context.now
) => {
  const storageKey = objectKeyFor(`studies/${preConsultationId}/seed-chest-xray.png`);
  const [study] = await context.transaction
    .insert(attachedStudies)
    .values({
      preConsultationId,
      type: StudyType.ChestXray,
      studyDate: at.toISOString().slice(0, 10),
      mimeType: StudyFormat.Png,
      sizeBytes: SEED_CHEST_XRAY_PNG.length,
      storageKey
    })
    .returning({ id: attachedStudies.id });

  context.uploads.push({ key: storageKey, content: SEED_CHEST_XRAY_PNG });
  const isCompleted = status === AiImageInterpretationStatus.Completed;

  const [interpretation] = await context.transaction
    .insert(aiImageInterpretations)
    .values({
      attachedStudyId: study!.id,
      status,
      model: isCompleted ? 'medgemma-4b-it' : null,
      modelVersion: isCompleted ? 'mock' : null,
      interpretation: isCompleted ? COMPLETED_INTERPRETATION : null
    })
    .returning({ id: aiImageInterpretations.id });

  return interpretation!.id;
};

const insertCompletedExtras = async (context: SeedContext, preConsultationId: string) => {
  const [summary] = await context.transaction
    .insert(preConsultationSummaries)
    .values({
      preConsultationId,
      status: PreConsultationSummaryStatus.Ready,
      confirmedByPatientAt: context.now
    })
    .returning({ id: preConsultationSummaries.id });

  await context.transaction.insert(preConsultationSummaryVersions).values([
    { summaryId: summary.id, number: 1, ...COMPLETED_FIRST_DRAFT, includesHceHistory: true },
    { summaryId: summary.id, number: 2, ...COMPLETED_SUMMARY, includesHceHistory: true }
  ]);
  await context.transaction.insert(summaryCorrections).values(
    COMPLETED_CORRECTIONS.map((correction) => ({
      ...correction,
      summaryId: summary.id,
      batchRequestId: randomUUID()
    }))
  );

  await insertSeedStudy(context, preConsultationId, AiImageInterpretationStatus.Completed);
};

const insertPatientRow = async (
  context: SeedContext,
  patient: Pick<SeedPatient, 'index' | 'firstName' | 'sex'>
) => {
  const identity = patientIdentity(patient);
  const userId = await insertUser(context, {
    role: UserRole.Patient,
    firstName: patient.firstName,
    lastName: identity.lastName,
    email: identity.email
  });
  const [patientRow] = await context.transaction
    .insert(patients)
    .values({
      userId,
      dni: identity.dni,
      dniIndex: identity.dni,
      birthDate: identity.birthDate,
      sex: patient.sex,
      phone: identity.phone,
      hceId: identity.hceId
    })
    .returning({ id: patients.id });

  return patientRow!.id;
};

const insertPatient = async (context: SeedContext, patient: SeedPatient) => {
  const patientId = await insertPatientRow(context, patient);
  const [appointment] = await context.transaction
    .insert(appointments)
    .values({
      id: patient.appointmentId,
      externalId: patient.appointmentExternalId,
      patientId,
      doctorId: context.doctorIds[patient.doctorExternalId]!,
      specialtyId: context.specialtyId,
      startsAt: new Date(
        Math.floor((context.now.getTime() + patient.hoursFromNow * HOUR_MS) / 60_000) * 60_000
      ),
      externalUpdatedAt: context.now
    })
    .returning({ id: appointments.id });
  const [preConsultation] = await context.transaction
    .insert(preConsultations)
    .values({
      appointmentId: appointment!.id,
      questionTreeId: context.treeId,
      ...preConsultationValues(patient.scenario, context.now)
    })
    .returning({ id: preConsultations.id });

  const messages = conversationFor(patient.scenario);

  if (messages.length > 0) {
    await context.transaction.insert(anamnesisMessages).values(
      messages.map((message, index) => ({
        preConsultationId: preConsultation!.id,
        order: index + 1,
        sender: message.sender,
        kind: message.kind,
        text: message.text,
        alarmSource: message.alarmSource ?? null,
        questionNodeId: message.node ? context.nodeIds[message.node] : null
      }))
    );
  }

  if (patient.scenario === SeedScenario.Completed) {
    await insertCompletedExtras(context, preConsultation!.id);
  }

  if (patient.hasSeedStudy) {
    await insertSeedStudy(context, preConsultation!.id, AiImageInterpretationStatus.Pending);
  }
};

const insertConcordanceCase = async (
  context: SeedContext,
  history: SeedConcordanceHistory,
  patientId: string,
  position: number,
  concordanceCase: SeedConcordanceCase
) => {
  const at = new Date(context.now.getTime() - concordanceCase.daysAgo * DAY_MS);
  const doctorId = context.doctorIds[history.patient.doctorExternalId]!;
  const appointmentId = historicalAppointmentId(history, position);

  await context.transaction.insert(appointments).values({
    id: appointmentId,
    externalId: `historial-${history.appointmentIdPrefix}${String(position).padStart(2, '0')}`,
    patientId,
    doctorId,
    specialtyId: context.specialtyId,
    startsAt: at,
    externalUpdatedAt: at
  });
  const [preConsultation] = await context.transaction
    .insert(preConsultations)
    .values({
      appointmentId,
      questionTreeId: context.treeId,
      ...preConsultationValues(SeedScenario.Completed, at)
    })
    .returning({ id: preConsultations.id });
  const interpretationId = await insertSeedStudy(
    context,
    preConsultation!.id,
    AiImageInterpretationStatus.Completed,
    at
  );
  const [diagnosis] = await context.transaction
    .insert(diagnoses)
    .values({
      appointmentId,
      doctorId,
      icd10Code: SEED_HISTORICAL_DIAGNOSIS_CODE,
      status: DiagnosisStatus.Sealed,
      sealedAt: at,
      createdAt: at,
      updatedAt: at
    })
    .returning({ id: diagnoses.id });

  await context.transaction.insert(doctorAiComparisons).values({
    diagnosisId: diagnosis!.id,
    aiImageInterpretationId: interpretationId,
    status: DoctorAiComparisonStatus.Ready,
    content: SEED_COMPARISON_CONTENT,
    createdAt: at,
    updatedAt: at
  });
  await context.transaction.insert(concordanceEvaluations).values({
    diagnosisId: diagnosis!.id,
    aiImageInterpretationId: interpretationId,
    rating: concordanceCase.rating,
    createdAt: at
  });
};

const insertConcordanceHistory = async (context: SeedContext, history: SeedConcordanceHistory) => {
  const patientId = await insertPatientRow(context, history.patient);

  for (const [offset, concordanceCase] of history.cases.entries()) {
    await insertConcordanceCase(context, history, patientId, offset + 1, concordanceCase);
  }
};

export const seedDatabase = async (transaction: Transaction) => {
  const passwordHash = await hashPassword(seedPassword);
  const now = new Date();

  const [specialty] = await transaction
    .insert(specialties)
    .values(SPECIALTY)
    .returning({ id: specialties.id });
  await transaction.insert(icd10Codes).values(
    ICD10_CATALOG.map(([code, description]) => ({
      code,
      description,
      searchText: foldSearchText(`${code} ${description}`)
    }))
  );

  const adminId = await insertUser({ transaction, passwordHash }, ADMIN);
  await insertUser({ transaction, passwordHash }, LOCKOUT_ADMIN);
  const doctorIds: Record<string, string> = {};

  for (const doctor of DOCTORS) {
    const userId = await insertUser(
      { transaction, passwordHash },
      {
        role: UserRole.Doctor,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        email: doctor.email
      }
    );
    const [row] = await transaction
      .insert(doctors)
      .values({ userId, licenseNumber: doctor.licenseNumber, externalId: doctor.externalId })
      .returning({ id: doctors.id });
    await transaction
      .insert(doctorSpecialties)
      .values({ doctorId: row!.id, specialtyId: specialty!.id });
    doctorIds[doctor.externalId] = row!.id;
  }

  const { treeId, nodeIds } = await insertTree(transaction, specialty!.id, adminId);
  const context: SeedContext = {
    transaction,
    uploads: [],
    passwordHash,
    now,
    specialtyId: specialty!.id,
    treeId,
    nodeIds,
    doctorIds
  };

  for (const patient of PATIENTS) {
    await insertPatient(context, patient);
  }

  for (const history of CONCORDANCE_HISTORY) {
    await insertConcordanceHistory(context, history);
  }

  return context.uploads;
};

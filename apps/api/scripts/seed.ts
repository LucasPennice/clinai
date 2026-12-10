import {
  AiImageInterpretationStatus,
  AnamnesisMessageSender,
  PreConsultationStatus,
  PreConsultationSummaryStatus,
  QuestionNodeType,
  QuestionTreeStatus,
  StudyType,
  UrgencySource,
  UserRole
} from '@clinai/domain';
import { z } from 'zod';
import type { Transaction } from '@backend/infra/db.ts';
import { hashPassword } from '@backend/infra/passwordHash.ts';
import {
  aiImageInterpretations,
  anamnesisMessages,
  appointments,
  attachedStudies,
  doctors,
  doctorSpecialties,
  icd10Codes,
  patients,
  preConsultations,
  preConsultationSummaries,
  questionNodeOptions,
  questionNodes,
  questionTrees,
  specialties,
  users
} from '@backend/schema/index.ts';
import {
  ADMIN,
  COMPLETED_INTERPRETATION,
  COMPLETED_SUMMARY,
  CONSENT_TEXT_VERSION,
  DOCTORS,
  EMERGENCY_MESSAGE,
  ICD10_CODES,
  LOCKOUT_ADMIN,
  PATIENTS,
  patientIdentity,
  SeedScenario,
  SPECIALTY,
  TREE_NODES,
  type SeedPatient
} from './seedData.ts';

const HOUR_MS = 60 * 60 * 1000;

const seedPassword = z.string().min(12).parse(process.env.SEED_PASSWORD);

interface SeedContext {
  transaction: Transaction;
  passwordHash: string;
  now: Date;
  specialtyId: string;
  treeId: string;
  nodeIds: Record<keyof typeof TREE_NODES, string>;
  doctorIds: Record<string, string>;
}

type MessageInput = {
  sender: AnamnesisMessageSender;
  text: string;
  node?: keyof typeof TREE_NODES;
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

const insertTree = async (transaction: Transaction, specialtyId: string, authorId: string) => {
  const [tree] = await transaction
    .insert(questionTrees)
    .values({ specialtyId, version: 1, status: QuestionTreeStatus.Published, authorId })
    .returning({ id: questionTrees.id });
  const treeId = tree!.id;

  const [anythingElse] = await transaction
    .insert(questionNodes)
    .values({ treeId, ...TREE_NODES.anythingElse, type: QuestionNodeType.Open })
    .returning({ id: questionNodes.id });
  const [chestPain] = await transaction
    .insert(questionNodes)
    .values({
      treeId,
      key: TREE_NODES.chestPain.key,
      text: TREE_NODES.chestPain.text,
      type: QuestionNodeType.SingleChoice
    })
    .returning({ id: questionNodes.id });
  const [reason] = await transaction
    .insert(questionNodes)
    .values({
      treeId,
      key: TREE_NODES.reason.key,
      text: TREE_NODES.reason.text,
      type: QuestionNodeType.SingleChoice,
      isInitial: true
    })
    .returning({ id: questionNodes.id });

  const nodeIds = { reason: reason!.id, chestPain: chestPain!.id, anythingElse: anythingElse!.id };
  const [pain, respiratory, other] = TREE_NODES.reason.options;
  const [yes, no] = TREE_NODES.chestPain.options;

  await transaction.insert(questionNodeOptions).values([
    { nodeId: nodeIds.reason, position: 1, text: pain!, nextNodeId: nodeIds.chestPain },
    { nodeId: nodeIds.reason, position: 2, text: respiratory!, nextNodeId: nodeIds.anythingElse },
    {
      nodeId: nodeIds.reason,
      position: 3,
      text: other!,
      nextNodeId: nodeIds.anythingElse,
      isOther: true
    },
    {
      nodeId: nodeIds.chestPain,
      position: 1,
      text: yes!,
      nextNodeId: nodeIds.anythingElse,
      isAlarmSymptom: true
    },
    { nodeId: nodeIds.chestPain, position: 2, text: no!, nextNodeId: nodeIds.anythingElse }
  ]);

  return { treeId, nodeIds };
};

const conversationFor = (scenario: SeedScenario): MessageInput[] => {
  const ask = (node: keyof typeof TREE_NODES): MessageInput => ({
    sender: AnamnesisMessageSender.Tree,
    text: TREE_NODES[node].text,
    node
  });
  const answer = (node: keyof typeof TREE_NODES, text: string): MessageInput => ({
    sender: AnamnesisMessageSender.Patient,
    text,
    node
  });

  if (scenario === SeedScenario.Completed) {
    return [
      ask('reason'),
      answer('reason', TREE_NODES.reason.options[1]!),
      ask('anythingElse'),
      answer('anythingElse', 'Tengo tos con flema desde hace cinco días y fiebre desde hace dos.')
    ];
  }

  if (scenario === SeedScenario.Incomplete) {
    return [ask('reason'), answer('reason', TREE_NODES.reason.options[1]!), ask('anythingElse')];
  }

  if (scenario === SeedScenario.Urgent) {
    return [
      ask('reason'),
      answer('reason', TREE_NODES.reason.options[0]!),
      ask('chestPain'),
      answer('chestPain', TREE_NODES.chestPain.options[0]!),
      { sender: AnamnesisMessageSender.Tree, text: EMERGENCY_MESSAGE },
      ask('anythingElse')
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

const insertCompletedExtras = async (context: SeedContext, preConsultationId: string) => {
  await context.transaction.insert(preConsultationSummaries).values({
    preConsultationId,
    status: PreConsultationSummaryStatus.Ready,
    ...COMPLETED_SUMMARY,
    includesHceHistory: true,
    confirmedByPatientAt: context.now
  });

  const [study] = await context.transaction
    .insert(attachedStudies)
    .values({
      preConsultationId,
      type: StudyType.ChestXray,
      studyDate: context.now.toISOString().slice(0, 10),
      mimeType: 'image/png',
      sizeBytes: 68,
      storageKey: `studies/${preConsultationId}/seed-chest-xray.png`
    })
    .returning({ id: attachedStudies.id });

  await context.transaction.insert(aiImageInterpretations).values({
    attachedStudyId: study!.id,
    status: AiImageInterpretationStatus.Completed,
    model: 'medgemma-4b-it',
    modelVersion: 'mock',
    interpretation: COMPLETED_INTERPRETATION
  });
};

const insertPatient = async (context: SeedContext, patient: SeedPatient) => {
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
  const [appointment] = await context.transaction
    .insert(appointments)
    .values({
      id: patient.appointmentId,
      externalId: patient.appointmentExternalId,
      patientId: patientRow!.id,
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
        text: message.text,
        questionNodeId: message.node ? context.nodeIds[message.node] : null
      }))
    );
  }

  if (patient.scenario === SeedScenario.Completed) {
    await insertCompletedExtras(context, preConsultation!.id);
  }
};

export const seedDatabase = async (transaction: Transaction) => {
  const passwordHash = await hashPassword(seedPassword);
  const now = new Date();

  const [specialty] = await transaction
    .insert(specialties)
    .values(SPECIALTY)
    .returning({ id: specialties.id });
  await transaction.insert(icd10Codes).values(ICD10_CODES);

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
};

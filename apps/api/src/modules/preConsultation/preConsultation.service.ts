import type { Patient, PreConsultation } from '@clinai/domain';
import { now } from '@backend/infra/clock.ts';
import type { Transaction } from '@backend/infra/db.ts';
import { toConsentTarget } from './helpers/toConsentTarget.ts';
import { toConversationTarget } from './helpers/toConversationTarget.ts';
import { toPatientPreConsultation } from './helpers/toPatientPreConsultation.ts';
import { preConsultationRepository } from './preConsultation.repository.ts';

const listUpcomingForPatient = async (patientId: Patient['id']) => {
  const at = now();
  const rows = await preConsultationRepository.listUpcomingForPatient(patientId, at);

  return rows.map((row) => toPatientPreConsultation(row, at));
};

const findPatientViewById = async (preConsultationId: PreConsultation['id']) => {
  const row = await preConsultationRepository.findPatientRowById(preConsultationId);

  return row ? toPatientPreConsultation(row, now()) : null;
};

const findConsentTarget = async (preConsultationId: PreConsultation['id']) => {
  const row = await preConsultationRepository.findConsentTarget(preConsultationId);

  return row ? toConsentTarget(row, now()) : null;
};

const findConversationTarget = async (preConsultationId: PreConsultation['id']) => {
  const row = await preConsultationRepository.findConversationTarget(preConsultationId);

  return row ? toConversationTarget(row, now()) : null;
};

const completeWithoutSummary = (preConsultationId: PreConsultation['id'], transaction: Transaction) =>
  preConsultationRepository.completeWithoutSummary(preConsultationId, now(), transaction);

export const preConsultationService = {
  completeWithoutSummary,
  findConversationTarget,
  markUrgent: preConsultationRepository.markUrgent,
  createIfMissing: preConsultationRepository.createIfMissing,
  listUpcomingForPatient,
  findPatientViewById,
  findConsentTarget,
  decideConsent: preConsultationRepository.decideConsent
};

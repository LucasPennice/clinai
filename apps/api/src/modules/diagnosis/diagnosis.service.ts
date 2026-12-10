import type { Diagnosis } from '@clinai/domain';
import type { Transaction } from '@backend/infra/db.ts';
import { now } from '@backend/infra/clock.ts';
import { diagnosisRepository } from './diagnosis.repository.ts';
import type { DiagnosisDraft } from './types.ts';

const saveDraft = async (draft: DiagnosisDraft, transaction: Transaction) => {
  const diagnosisId = await diagnosisRepository.upsertDraft(draft, now(), transaction);

  if (diagnosisId) {
    await diagnosisRepository.replaceFindings(diagnosisId, draft.findings, transaction);
  }
};

const seal = (diagnosisId: Diagnosis['id'], transaction: Transaction) =>
  diagnosisRepository.seal(diagnosisId, now(), transaction);

export const diagnosisService = {
  findByAppointment: diagnosisRepository.findByAppointment,
  lockByAppointment: diagnosisRepository.lockByAppointment,
  saveDraft,
  seal
};

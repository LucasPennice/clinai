import { studyRepository } from './study.repository.ts';

export const studyService = { listForPatient: studyRepository.listForPatient };

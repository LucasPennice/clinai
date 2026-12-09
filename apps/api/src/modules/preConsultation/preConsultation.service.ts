import { preConsultationRepository } from './preConsultation.repository.ts';

export const preConsultationService = {
  createIfMissing: preConsultationRepository.createIfMissing
};

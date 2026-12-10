import { auditRepository } from './audit.repository.ts';

export const auditService = { record: auditRepository.insert };

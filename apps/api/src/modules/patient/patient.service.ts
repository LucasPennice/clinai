import type { Patient } from '@clinai/domain';
import { patientRepository } from './patient.repository.ts';

const findByDni = (dni: Patient['dni']) => patientRepository.findByDni(dni);

const findIdentity = (patientId: Patient['id']) => patientRepository.findIdentity(patientId);

export const patientService = { findByDni, findIdentity };

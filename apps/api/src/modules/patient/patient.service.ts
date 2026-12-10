import type { Patient } from '@clinai/domain';
import { patientRepository } from './patient.repository.ts';

const findByDni = (dni: Patient['dni']) => patientRepository.findByDni(dni);

export const patientService = { findByDni };

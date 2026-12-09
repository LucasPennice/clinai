import type { Appointment } from './appointment.ts';
import type { AttachedStudy } from './attachedStudy.ts';

export enum DiagnosisStatus {
  Draft = 'draft',
  Sealed = 'sealed'
}

export interface Diagnosis {
  id: string;

  appointmentId: Appointment['id'];

  icd10Code: string | null;

  text: string;

  status: DiagnosisStatus;

  sealedAt: string | null;
}

export interface StudyFinding {
  id: string;

  diagnosisId: Diagnosis['id'];

  attachedStudyId: AttachedStudy['id'];

  text: string;
}

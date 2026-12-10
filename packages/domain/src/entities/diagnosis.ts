import type { Appointment } from './appointment.ts';
import type { AttachedStudy } from './attachedStudy.ts';
import type { Icd10Code } from './icd10Code.ts';

export enum DiagnosisStatus {
  Draft = 'draft',
  Sealed = 'sealed'
}

export interface Diagnosis {
  id: string;

  appointmentId: Appointment['id'];

  icd10Code: Icd10Code['code'];

  note: string | null;

  status: DiagnosisStatus;

  sealedAt: string | null;
}

export interface StudyFinding {
  id: string;

  diagnosisId: Diagnosis['id'];

  attachedStudyId: AttachedStudy['id'];

  text: string;
}

export interface StudyFindingDto {
  attachedStudyId: StudyFinding['attachedStudyId'];

  text: StudyFinding['text'];
}

export interface DiagnosisDto {
  icd10Code: Icd10Code;

  note: Diagnosis['note'];

  status: Diagnosis['status'];

  sealedAt: Diagnosis['sealedAt'];

  findings: StudyFindingDto[];
}

export interface AppointmentDiagnosisDto {
  appointmentId: Appointment['id'];

  diagnosis: DiagnosisDto | null;
}

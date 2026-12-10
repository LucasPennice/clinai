import type {
  Appointment,
  Diagnosis,
  Doctor,
  DiagnosisStatus,
  StudyFindingDto
} from '@clinai/domain';

export interface StoredDiagnosis {
  id: Diagnosis['id'];
  icd10Code: Diagnosis['icd10Code'];
  note: Diagnosis['note'];
  status: DiagnosisStatus;
  sealedAt: Date | null;
  findings: StudyFindingDto[];
}

export interface DiagnosisDraft {
  appointmentId: Appointment['id'];
  doctorId: Doctor['id'];
  icd10Code: Diagnosis['icd10Code'];
  note: Diagnosis['note'];
  findings: StudyFindingDto[];
}

import { type AttachedStudyForDoctorDto, StudyType } from '@clinai/domain';
import type { DiagnosisFormValues } from '@mobile/features/DoctorDiagnosis/_Types/DiagnosisFormValues';

export const isMissingChestXrayFindings = (
  studies: AttachedStudyForDoctorDto[],
  findings: DiagnosisFormValues['findings']
) => studies.some((study) => study.type === StudyType.ChestXray && !findings[study.id]?.trim());

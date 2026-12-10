import { type AttachedStudyForDoctorDto, StudyType } from '@clinai/domain';

export const hasChestXray = (studies: AttachedStudyForDoctorDto[]) =>
  studies.some((study) => study.type === StudyType.ChestXray);

import { getTranslations } from '@clinai/i18n';
import { type PatientPreConsultationDto, PreConsultationStatus } from '@clinai/domain';

const { patientHome } = getTranslations('patientHome');

const DESCRIPTION_BY_STATUS: Record<PreConsultationStatus, string> = {
  [PreConsultationStatus.NotStarted]: patientHome.description.notStarted,
  [PreConsultationStatus.InProgress]: patientHome.description.inProgress,
  [PreConsultationStatus.Completed]: patientHome.description.completed,
  [PreConsultationStatus.Rejected]: patientHome.description.rejected
};

export const getPreConsultationDescription = (preConsultation: PatientPreConsultationDto) =>
  preConsultation.status === PreConsultationStatus.NotStarted && !preConsultation.isEnabled
    ? patientHome.description.notEnabled
    : DESCRIPTION_BY_STATUS[preConsultation.status];

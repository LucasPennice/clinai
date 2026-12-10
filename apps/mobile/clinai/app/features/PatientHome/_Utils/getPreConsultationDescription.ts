import { getTranslations } from '@clinai/i18n';
import {
  type PatientPreConsultationDto,
  PreConsultationStatus,
  PreConsultationSummaryStatus
} from '@clinai/domain';

const { patientHome } = getTranslations('patientHome');

const DESCRIPTION_BY_STATUS: Record<PreConsultationStatus, string> = {
  [PreConsultationStatus.NotStarted]: patientHome.description.notStarted,
  [PreConsultationStatus.InProgress]: patientHome.description.inProgress,
  [PreConsultationStatus.Completed]: patientHome.description.completed,
  [PreConsultationStatus.Rejected]: patientHome.description.rejected
};

export const getPreConsultationDescription = (preConsultation: PatientPreConsultationDto) => {
  if (preConsultation.status === PreConsultationStatus.NotStarted && !preConsultation.isEnabled) {
    return patientHome.description.notEnabled;
  }

  if (
    preConsultation.status === PreConsultationStatus.InProgress &&
    preConsultation.summaryStatus
  ) {
    return preConsultation.summaryStatus === PreConsultationSummaryStatus.Ready
      ? patientHome.description.summaryReady
      : patientHome.description.summaryPreparing;
  }

  return DESCRIPTION_BY_STATUS[preConsultation.status];
};

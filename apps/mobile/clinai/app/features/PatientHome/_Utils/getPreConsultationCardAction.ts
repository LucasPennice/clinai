import { type PatientPreConsultationDto, PreConsultationStatus } from '@clinai/domain';
import { PreConsultationCardAction } from '@mobile/features/PatientHome/_Constants/PreConsultationCardAction';

export const getPreConsultationCardAction = (preConsultation: PatientPreConsultationDto) => {
  if (!preConsultation.isEnabled || preConsultation.isClosed) return PreConsultationCardAction.None;

  if (preConsultation.status === PreConsultationStatus.NotStarted) {
    return PreConsultationCardAction.Start;
  }

  if (preConsultation.status === PreConsultationStatus.InProgress) {
    return preConsultation.summaryStatus === null
      ? PreConsultationCardAction.Continue
      : PreConsultationCardAction.ReviewSummary;
  }

  return PreConsultationCardAction.None;
};

import {
  AiImageInterpretationStatus,
  type AppointmentAiAnalysisDto,
  DoctorAiComparisonStatus
} from '@clinai/domain';

export const isAiAnalysisProcessing = (analysis: AppointmentAiAnalysisDto) =>
  analysis.studies.some(
    (study) =>
      study.interpretation.status === AiImageInterpretationStatus.Pending ||
      study.comparison?.status === DoctorAiComparisonStatus.Generating
  );

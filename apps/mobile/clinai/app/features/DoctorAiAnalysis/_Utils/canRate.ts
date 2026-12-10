import { AiImageInterpretationStatus, type StudyAiAnalysisDto } from '@clinai/domain';

export const canRate = (study: StudyAiAnalysisDto) =>
  study.evaluation === null &&
  study.interpretation.status === AiImageInterpretationStatus.Completed;

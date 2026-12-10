import type { AiImageInterpretation } from './aiImageInterpretation.ts';
import type { Appointment } from './appointment.ts';
import type { AttachedStudy } from './attachedStudy.ts';
import type { ConcordanceEvaluationDto, LowConcordanceNoticeDto } from './concordanceEvaluation.ts';
import type { DiagnosisDto } from './diagnosis.ts';
import type { DoctorAiComparisonDto } from './doctorAiComparison.ts';

export interface AiImageInterpretationDto {
  status: AiImageInterpretation['status'];

  model: AiImageInterpretation['model'];

  modelVersion: AiImageInterpretation['modelVersion'];

  interpretation: AiImageInterpretation['interpretation'];
}

export interface StudyAiAnalysisDto {
  attachedStudyId: AttachedStudy['id'];

  type: AttachedStudy['type'];

  studyDate: AttachedStudy['studyDate'];

  interpretation: AiImageInterpretationDto;

  comparison: DoctorAiComparisonDto | null;

  evaluation: ConcordanceEvaluationDto | null;
}

export interface AppointmentAiAnalysisDto {
  appointmentId: Appointment['id'];

  diagnosis: DiagnosisDto;

  studies: StudyAiAnalysisDto[];

  lowConcordanceNotice: LowConcordanceNoticeDto | null;
}

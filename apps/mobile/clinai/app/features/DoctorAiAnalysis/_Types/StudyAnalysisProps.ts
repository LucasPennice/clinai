import type {
  Appointment,
  DiagnosisDto,
  LowConcordanceNoticeDto,
  StudyAiAnalysisDto
} from '@clinai/domain';

export interface StudyAnalysisProps {
  appointmentId: Appointment['id'];

  study: StudyAiAnalysisDto;

  diagnosis: DiagnosisDto;

  lowConcordanceNotice: LowConcordanceNoticeDto | null;

  isLastToRate: boolean;

  onRated: () => void;

  onDone: () => void;
}

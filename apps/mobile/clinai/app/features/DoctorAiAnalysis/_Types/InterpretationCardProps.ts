import type { AiImageInterpretationDto, LowConcordanceNoticeDto } from '@clinai/domain';

export interface InterpretationCardProps {
  interpretation: AiImageInterpretationDto;

  lowConcordanceNotice: LowConcordanceNoticeDto | null;
}

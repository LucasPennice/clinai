import type { DiagnosisDto } from '@clinai/domain';

export interface DiagnosisCardProps {
  diagnosis: DiagnosisDto;

  finding: string | null;
}

import type { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import type { ConsentSectionTone } from '@mobile/features/PatientConsent/_Constants/ConsentSectionTone';

export interface ConsentSectionProps {
  icon: IconName;
  tone: ConsentSectionTone;
  title?: string;
  paragraphs: string[];
}

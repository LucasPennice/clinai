import { getTranslations } from '@clinai/i18n';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import type { ConsentSectionProps } from '@mobile/features/PatientConsent/_Types/ConsentSectionProps';
import { ConsentSectionTone } from './ConsentSectionTone';

const { consent } = getTranslations('consent');

export const CONSENT_SECTIONS: ConsentSectionProps[] = [
  {
    icon: IconName.Sparkles,
    tone: ConsentSectionTone.Info,
    title: consent.aiTitle,
    paragraphs: [consent.aiFollowUp, consent.aiSummary, consent.aiImaging, consent.aiDecisions]
  },
  {
    icon: IconName.Lock,
    tone: ConsentSectionTone.Info,
    title: consent.dataTitle,
    paragraphs: [consent.dataBody]
  },
  {
    icon: IconName.CalendarCheck,
    tone: ConsentSectionTone.Info,
    title: consent.rejectTitle,
    paragraphs: [consent.rejectBody]
  },
  {
    icon: IconName.Alert,
    tone: ConsentSectionTone.Warning,
    paragraphs: [consent.emergency]
  }
];

import { getTranslations } from '@clinai/i18n';
import type { StaticScreenProps } from '@react-navigation/native';
import { Screen } from '@clinai/mobile-shared/components/Screen/Public/Screen';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import type { PreConsultationRouteParams } from '@mobile/routes';

const { preConsultation } = getTranslations('preConsultation');

export function PatientStudiesPage(_props: StaticScreenProps<PreConsultationRouteParams>) {
  return (
    <Screen testID="studies-screen">
      <Text variant={TextVariant.Title} accessibilityRole="header">
        {preConsultation.studiesTitle}
      </Text>
    </Screen>
  );
}

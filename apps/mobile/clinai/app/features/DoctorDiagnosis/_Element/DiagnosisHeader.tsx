import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorDiagnosisTestId } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisTestIds';
import type { DiagnosisHeaderProps } from '@mobile/features/DoctorDiagnosis/_Types/DiagnosisHeaderProps';

const { doctorDiagnosis } = getTranslations('doctorDiagnosis');

function DiagnosisHeaderComponent(props: DiagnosisHeaderProps) {
  const { title, meta, onBack } = props;

  return (
    <Box style={styles.header}>
      <Button
        testID={DoctorDiagnosisTestId.Back}
        accessibilityLabel={doctorDiagnosis.back}
        onPress={onBack}
        style={styles.back}
      >
        <Icon name={IconName.ChevronLeft} color="primary" size={18} />
        <Text style={styles.backLabel}>{doctorDiagnosis.back}</Text>
      </Button>
      {title && (
        <Box style={styles.titles}>
          <Text
            testID={DoctorDiagnosisTestId.Title}
            variant={TextVariant.Display}
            style={styles.title}
          >
            {title}
          </Text>
          {meta && (
            <Text testID={DoctorDiagnosisTestId.Meta} style={styles.meta}>
              {meta}
            </Text>
          )}
        </Box>
      )}
    </Box>
  );
}

export const DiagnosisHeader = memo(DiagnosisHeaderComponent);

const styles = StyleSheet.create((theme) => ({
  header: {
    gap: theme.spacing.lg
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.spacing.xs
  },
  backLabel: {
    ...theme.typography.label,
    color: theme.colors.primary
  },
  titles: {
    gap: theme.spacing.xs
  },
  title: {
    fontSize: 32,
    lineHeight: 38
  },
  meta: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));

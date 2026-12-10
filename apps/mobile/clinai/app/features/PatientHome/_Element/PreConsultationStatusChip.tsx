import { memo } from 'react';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { PatientHomeTestId } from '@mobile/features/PatientHome/_Constants/patientHomeTestIds';
import { PRE_CONSULTATION_STATUS_DISPLAY } from '@mobile/features/PatientHome/_Constants/preConsultationStatusDisplay';
import type { PreConsultationStatusChipProps } from '@mobile/features/PatientHome/_Types/PreConsultationStatusChipProps';

function PreConsultationStatusChipComponent(props: PreConsultationStatusChipProps) {
  const { status } = props;
  const { label, tone } = PRE_CONSULTATION_STATUS_DISPLAY[status];

  const toneStyles = styles.useVariants({ tone });

  return (
    <Box style={toneStyles.chip}>
      <Text testID={PatientHomeTestId.Status} variant={TextVariant.Label} style={toneStyles.label}>
        {label}
      </Text>
    </Box>
  );
}

export const PreConsultationStatusChip = memo(PreConsultationStatusChipComponent);

const styles = StyleSheet.create((theme) => ({
  chip: {
    alignSelf: 'flex-start',
    borderRadius: theme.radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
    variants: {
      tone: {
        pending: { backgroundColor: theme.colors.warningSurface },
        active: { backgroundColor: theme.colors.surfaceMuted },
        done: { backgroundColor: theme.colors.successSurface },
        neutral: { backgroundColor: theme.colors.surfaceMuted }
      }
    }
  },
  label: {
    fontSize: 14,
    variants: {
      tone: {
        pending: { color: theme.colors.onWarning },
        active: { color: theme.colors.primary },
        done: { color: theme.colors.onSuccess },
        neutral: { color: theme.colors.textMuted }
      }
    }
  }
}));

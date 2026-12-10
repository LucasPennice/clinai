import { memo } from 'react';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { PRE_CONSULTATION_STATUS_DISPLAY } from '@mobile/features/DoctorAgenda/_Constants/preConsultationStatusDisplay';
import type { PreConsultationStatusTagProps } from '@mobile/features/DoctorAgenda/_Types/PreConsultationStatusTagProps';

function PreConsultationStatusTagComponent(props: PreConsultationStatusTagProps) {
  const { label, tone } = PRE_CONSULTATION_STATUS_DISPLAY[props.status];

  const toneStyles = styles.useVariants({ tone });

  return (
    <Box style={toneStyles.tag}>
      <Text style={toneStyles.label}>{label}</Text>
    </Box>
  );
}

export const PreConsultationStatusTag = memo(PreConsultationStatusTagComponent);

const styles = StyleSheet.create((theme) => ({
  tag: {
    borderRadius: theme.radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 12,
    variants: {
      tone: {
        completed: { backgroundColor: theme.colors.primarySurface },
        active: { backgroundColor: theme.colors.surfaceMuted },
        pending: { backgroundColor: theme.colors.warningSurface },
        neutral: { backgroundColor: theme.colors.neutralSurface }
      }
    }
  },
  label: {
    fontFamily: theme.typography.label.fontFamily,
    fontSize: 14,
    lineHeight: 18,
    variants: {
      tone: {
        completed: { color: theme.colors.onPrimarySurface },
        active: { color: theme.colors.primary },
        pending: { color: theme.colors.onWarning },
        neutral: { color: theme.colors.onNeutral }
      }
    }
  }
}));

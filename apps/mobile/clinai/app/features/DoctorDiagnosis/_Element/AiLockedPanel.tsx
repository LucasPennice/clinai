import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { SIDE_PANEL_MIN_WIDTH } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisLayout';
import { DoctorDiagnosisTestId } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisTestIds';

const { doctorDiagnosis } = getTranslations('doctorDiagnosis');
const { aiLocked: copy } = doctorDiagnosis;

function AiLockedPanelComponent() {
  return (
    <Box testID={DoctorDiagnosisTestId.AiLocked} style={styles.panel}>
      <Box style={styles.badge}>
        <Icon name={IconName.Lock} color="urgent" size={26} />
      </Box>
      <Text style={styles.title}>{copy.title}</Text>
      <Text style={styles.body}>{copy.body}</Text>
    </Box>
  );
}

export const AiLockedPanel = memo(AiLockedPanelComponent);

const styles = StyleSheet.create((theme) => ({
  panel: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: SIDE_PANEL_MIN_WIDTH,
    minWidth: 0,
    alignItems: 'flex-start',
    gap: 14,
    paddingVertical: 28,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.brandSurface
  },
  badge: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.brandSurfaceActive
  },
  title: {
    ...theme.typography.label,
    fontSize: 20,
    lineHeight: 26,
    color: theme.colors.onBrandSurface
  },
  body: {
    ...theme.typography.body,
    color: theme.colors.onBrandSurfaceMuted
  }
}));

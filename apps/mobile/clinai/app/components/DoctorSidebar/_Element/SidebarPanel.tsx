import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { SIDEBAR_WIDTH } from '@mobile/components/DoctorSidebar/_Constants/doctorSidebarLayout';
import { DoctorSidebarTestId } from '@mobile/components/DoctorSidebar/_Constants/doctorSidebarTestIds';
import { useDoctorSidebar } from '@mobile/components/DoctorSidebar/Public/useDoctorSidebar';

const { doctorSidebar } = getTranslations('doctorSidebar');

function SidebarPanelComponent() {
  const { doctorName, specialtyLabel } = useDoctorSidebar();

  return (
    <View
      testID={DoctorSidebarTestId.Sidebar}
      accessibilityRole="menu"
      accessibilityLabel={doctorSidebar.menuLabel}
      style={styles.sidebar}
    >
      <Box style={styles.brand}>
        <Box style={styles.brandMark}>
          <Icon name={IconName.Stethoscope} color="onBrandSurface" size={18} />
        </Box>
        <Text variant={TextVariant.Title} style={styles.brandName}>
          {doctorSidebar.brand}
        </Text>
      </Box>
      <Box style={[styles.item, styles.itemActive]}>
        <Text variant={TextVariant.Label} style={styles.itemActiveLabel}>
          {doctorSidebar.agenda}
        </Text>
      </Box>
      <Box style={styles.item}>
        <Text style={styles.itemLabel}>{doctorSidebar.indicators}</Text>
      </Box>
      <Box style={styles.doctor}>
        <Text testID={DoctorSidebarTestId.DoctorName} style={styles.doctorText}>
          {doctorName}
        </Text>
        <Text style={styles.doctorText}>{specialtyLabel}</Text>
      </Box>
    </View>
  );
}

export const SidebarPanel = memo(SidebarPanelComponent);

const styles = StyleSheet.create((theme) => ({
  sidebar: {
    flexGrow: 1,
    width: SIDEBAR_WIDTH,
    backgroundColor: theme.colors.brandSurface,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    gap: 6
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: theme.spacing.sm,
    paddingBottom: 20
  },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center'
  },
  brandName: {
    fontSize: 22,
    color: theme.colors.onBrandSurface
  },
  item: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 10
  },
  itemActive: {
    backgroundColor: theme.colors.brandSurfaceActive
  },
  itemActiveLabel: {
    color: theme.colors.onBrandSurface
  },
  itemLabel: {
    ...theme.typography.body,
    color: theme.colors.onBrandSurfaceMuted
  },
  doctor: {
    marginTop: 'auto',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.brandDivider
  },
  doctorText: {
    ...theme.typography.caption,
    color: theme.colors.onBrandSurfaceMuted
  }
}));

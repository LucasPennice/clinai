import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { SIDEBAR_WIDTH } from '@mobile/components/Workspace/_Constants/sidebarLayout';
import { WorkspaceTestId } from '@mobile/components/Workspace/_Constants/workspaceTestIds';
import { useSidebar } from '@mobile/components/Workspace/_Hooks/useSidebar';
import type { SidebarPanelProps } from '@mobile/components/Workspace/_Types/SidebarPanelProps';
import { SidebarItem } from './SidebarItem';

const { workspaceSidebar } = getTranslations('workspaceSidebar');

function SidebarPanelComponent(props: SidebarPanelProps) {
  const { section, onSelectSection } = props;
  const { sections, userName, userDetail } = useSidebar(onSelectSection);

  return (
    <View
      testID={WorkspaceTestId.Sidebar}
      accessibilityRole="menu"
      accessibilityLabel={workspaceSidebar.menuLabel}
      style={styles.sidebar}
    >
      <Box style={styles.brand}>
        <Box style={styles.brandMark}>
          <Icon name={IconName.Stethoscope} color="onBrandSurface" size={18} />
        </Box>
        <Text variant={TextVariant.Title} style={styles.brandName}>
          {workspaceSidebar.brand}
        </Text>
      </Box>
      {sections.map((item) => (
        <SidebarItem
          key={item.section}
          label={item.label}
          testID={item.testID}
          isActive={item.section === section}
          onPress={item.open}
        />
      ))}
      <Box style={styles.user}>
        <Text testID={WorkspaceTestId.UserName} style={styles.userText}>
          {userName}
        </Text>
        <Text style={styles.userText}>{userDetail}</Text>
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
  user: {
    marginTop: 'auto',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.brandDivider
  },
  userText: {
    ...theme.typography.caption,
    color: theme.colors.onBrandSurfaceMuted
  }
}));

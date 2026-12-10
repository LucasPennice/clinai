import { memo } from 'react';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import type { SidebarItemProps } from '@mobile/components/Workspace/_Types/SidebarItemProps';

function SidebarItemComponent(props: SidebarItemProps) {
  const { label, testID, isActive, onPress } = props;

  const itemStyles = styles.useVariants({ isActive });

  return (
    <Button
      testID={testID}
      accessibilityLabel={label}
      isSelected={isActive}
      onPress={onPress}
      style={itemStyles.item}
    >
      <Text style={itemStyles.label}>{label}</Text>
    </Button>
  );
}

export const SidebarItem = memo(SidebarItemComponent);

const styles = StyleSheet.create((theme) => ({
  item: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 10,
    variants: {
      isActive: {
        true: { backgroundColor: theme.colors.brandSurfaceActive },
        false: {}
      }
    }
  },
  label: {
    ...theme.typography.body,
    variants: {
      isActive: {
        true: { fontFamily: theme.typography.label.fontFamily, color: theme.colors.onBrandSurface },
        false: { color: theme.colors.onBrandSurfaceMuted }
      }
    }
  }
}));

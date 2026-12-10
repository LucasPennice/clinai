import { memo } from 'react';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { StyleSheet } from 'react-native-unistyles';
import type { ViewerToolButtonProps } from '@mobile/features/DoctorAppointment/_Types/ViewerToolButtonProps';

function ViewerToolButtonComponent(props: ViewerToolButtonProps) {
  const { testID, icon, label, disabled, onPress } = props;
  const buttonStyles = styles.useVariants({ isDisabled: disabled === true });

  return (
    <Button
      testID={testID}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={buttonStyles.button}
    >
      <Icon name={icon} color="onBrandSurface" size={20} />
    </Button>
  );
}

export const ViewerToolButton = memo(ViewerToolButtonComponent);

const styles = StyleSheet.create((theme) => ({
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.brandSurfaceActive,
    variants: {
      isDisabled: {
        true: { opacity: 0.4 },
        false: { opacity: 1 }
      }
    }
  }
}));

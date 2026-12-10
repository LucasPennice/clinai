import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { PICK_AREA_MIN_HEIGHT } from '@mobile/features/PatientStudies/_Constants/patientStudiesLayout';
import { PatientStudiesTestId } from '@mobile/features/PatientStudies/_Constants/patientStudiesTestIds';
import type { StudyPickAreaProps } from '@mobile/features/PatientStudies/_Types/StudyPickAreaProps';

const { studies } = getTranslations('studies');

const PICK_ICON_SIZE = 32;

function StudyPickAreaComponent(props: StudyPickAreaProps) {
  const { disabled, onPress } = props;
  const areaStyles = styles.useVariants({ disabled });

  return (
    <Button
      testID={PatientStudiesTestId.PickButton}
      accessibilityLabel={studies.pick}
      disabled={disabled}
      onPress={onPress}
      style={areaStyles.area}
    >
      <Icon name={IconName.Upload} color="primary" size={PICK_ICON_SIZE} />
      <Text style={styles.title}>{studies.pick}</Text>
      <Text style={styles.hint}>{studies.pickHint}</Text>
    </Button>
  );
}

export const StudyPickArea = memo(StudyPickAreaComponent);

const styles = StyleSheet.create((theme) => ({
  area: {
    minHeight: PICK_AREA_MIN_HEIGHT,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: theme.colors.accent,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    variants: {
      disabled: {
        true: { opacity: 0.5 },
        false: { opacity: 1 }
      }
    }
  },
  title: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.text
  },
  hint: {
    ...theme.typography.caption,
    fontSize: 13,
    color: theme.colors.textMuted
  }
}));

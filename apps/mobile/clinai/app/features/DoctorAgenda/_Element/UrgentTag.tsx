import { memo, useState } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { Pressable } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorAgendaTestId } from '@mobile/features/DoctorAgenda/_Constants/doctorAgendaTestIds';
import { URGENCY_SOURCE_LABELS } from '@mobile/features/DoctorAgenda/_Constants/urgencySourceLabels';
import type { UrgentTagProps } from '@mobile/features/DoctorAgenda/_Types/UrgentTagProps';

const { doctorAgenda } = getTranslations('doctorAgenda');

function UrgentTagComponent(props: UrgentTagProps) {
  const sourceLabel = props.source ? URGENCY_SOURCE_LABELS[props.source] : null;
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Pressable
      testID={DoctorAgendaTestId.UrgentTag}
      accessibilityLabel={
        sourceLabel ? `${doctorAgenda.urgent}. ${sourceLabel}` : doctorAgenda.urgent
      }
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      style={styles.anchor}
    >
      <Box style={styles.tag}>
        <Icon name={IconName.Alert} color="onUrgent" size={14} />
        <Text style={styles.label}>{doctorAgenda.urgent}</Text>
      </Box>
      {isHovered && sourceLabel && (
        <Box style={styles.tooltip}>
          <Text testID={DoctorAgendaTestId.UrgencySource} style={styles.tooltipText}>
            {sourceLabel}
          </Text>
        </Box>
      )}
    </Pressable>
  );
}

export const UrgentTag = memo(UrgentTagComponent);

const styles = StyleSheet.create((theme) => ({
  anchor: {
    position: 'relative'
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: theme.radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: theme.colors.urgent
  },
  label: {
    fontFamily: theme.typography.label.fontFamily,
    fontSize: 14,
    lineHeight: 18,
    color: theme.colors.onUrgent
  },
  tooltip: {
    position: 'absolute',
    top: '100%',
    left: 0,
    marginTop: 6,
    zIndex: 1,
    paddingVertical: 6,
    paddingHorizontal: 10,
    minWidth: 240,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.brandSurface,
    ...theme.shadow.medium
  },
  tooltipText: {
    ...theme.typography.caption,
    color: theme.colors.onBrandSurface
  }
}));

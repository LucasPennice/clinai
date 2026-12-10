import { memo } from 'react';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import type { SectionLabelProps } from '@mobile/features/PatientHome/_Types/SectionLabelProps';

function SectionLabelComponent(props: SectionLabelProps) {
  const { children } = props;

  return (
    <Text variant={TextVariant.Label} accessibilityRole="header" style={styles.label}>
      {children.toUpperCase()}
    </Text>
  );
}

export const SectionLabel = memo(SectionLabelComponent);

const styles = StyleSheet.create((theme) => ({
  label: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.8,
    color: theme.colors.textMuted
  }
}));

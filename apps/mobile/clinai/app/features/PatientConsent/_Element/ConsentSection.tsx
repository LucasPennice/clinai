import { memo } from 'react';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { ConsentSectionTone } from '@mobile/features/PatientConsent/_Constants/ConsentSectionTone';
import {
  SECTION_BADGE_SIZE,
  SECTION_ICON_SIZE
} from '@mobile/features/PatientConsent/_Constants/patientConsentLayout';
import type { ConsentSectionProps } from '@mobile/features/PatientConsent/_Types/ConsentSectionProps';

function ConsentSectionComponent(props: ConsentSectionProps) {
  const { icon, tone, title, paragraphs } = props;
  const toneStyles = styles.useVariants({ tone });
  const iconColor = tone === ConsentSectionTone.Warning ? 'onWarning' : 'primary';

  return (
    <Content style={styles.section}>
      <Box style={toneStyles.badge}>
        <Icon name={icon} color={iconColor} size={SECTION_ICON_SIZE} />
      </Box>
      <Content style={styles.body}>
        {title && (
          <Text variant={TextVariant.Label} accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
        )}
        {paragraphs.map((paragraph) => (
          <Text key={paragraph} style={styles.paragraph}>
            {paragraph}
          </Text>
        ))}
      </Content>
    </Content>
  );
}

export const ConsentSection = memo(ConsentSectionComponent);

const styles = StyleSheet.create((theme) => ({
  section: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md - 4
  },
  badge: {
    width: SECTION_BADGE_SIZE,
    height: SECTION_BADGE_SIZE,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    variants: {
      tone: {
        info: { backgroundColor: theme.colors.surfaceMuted },
        warning: { backgroundColor: theme.colors.warningSurface }
      }
    }
  },
  body: {
    flex: 1,
    gap: theme.spacing.sm
  },
  title: {
    color: theme.colors.text
  },
  paragraph: {
    ...theme.typography.body,
    fontSize: 15,
    lineHeight: 21,
    color: theme.colors.text
  }
}));

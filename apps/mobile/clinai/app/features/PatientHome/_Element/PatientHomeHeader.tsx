import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { useSafeAreaInsets } from '@clinai/mobile-shared/components/SafeArea/Public/useSafeAreaInsets';
import { StatusBar } from '@clinai/mobile-shared/components/StatusBar/Public/StatusBar';
import { StatusBarStyle } from '@clinai/mobile-shared/components/StatusBar/Public/StatusBarStyle';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { PatientHomeTestId } from '@mobile/features/PatientHome/_Constants/patientHomeTestIds';
import {
  BRAND_MARK_ICON_SIZE,
  HEADER_TOP_PADDING,
  PATIENT_HOME_MAX_WIDTH
} from '@mobile/features/PatientHome/_Constants/patientHomeLayout';
import type { PatientHomeHeaderProps } from '@mobile/features/PatientHome/_Types/PatientHomeHeaderProps';

const { patientHome } = getTranslations('patientHome');

function PatientHomeHeaderComponent(props: PatientHomeHeaderProps) {
  const { firstName } = props;
  const insets = useSafeAreaInsets();

  return (
    <Container style={[styles.header, { paddingTop: insets.top + HEADER_TOP_PADDING }]}>
      <StatusBar style={StatusBarStyle.Light} />
      <Content style={styles.column}>
        <Content style={styles.brand}>
          <Box style={styles.brandMark}>
            <Icon name={IconName.Stethoscope} color="onBrandSurface" size={BRAND_MARK_ICON_SIZE} />
          </Box>
          <Text variant={TextVariant.Title} style={styles.brandName}>
            {patientHome.brand}
          </Text>
        </Content>
        <Text
          testID={PatientHomeTestId.Greeting}
          accessibilityRole="header"
          style={styles.greeting}
        >
          {replaceTranslation(patientHome.greeting, [firstName])}
        </Text>
      </Content>
    </Container>
  );
}

export const PatientHomeHeader = memo(PatientHomeHeaderComponent);

const styles = StyleSheet.create((theme) => ({
  header: {
    backgroundColor: theme.colors.brandSurface,
    paddingHorizontal: theme.spacing.screen,
    paddingBottom: theme.spacing.xl + theme.spacing.md,
    alignItems: 'center'
  },
  column: {
    width: '100%',
    maxWidth: PATIENT_HOME_MAX_WIDTH - theme.spacing.screen * 2,
    gap: theme.spacing.md
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  brandMark: {
    width: theme.sizes.brandMark,
    height: theme.sizes.brandMark,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center'
  },
  brandName: {
    color: theme.colors.onBrandSurface
  },
  greeting: {
    ...theme.typography.body,
    fontSize: 22,
    lineHeight: 28,
    color: theme.colors.onBrandSurface
  }
}));

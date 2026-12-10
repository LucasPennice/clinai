import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Wrapper } from '@clinai/mobile-shared/components/Layout/Public/Wrapper';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { Image } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

const { login } = getTranslations('login');

const logo = require('../../../../assets/images/icon-512.png');

export function LoginHeader() {
  return (
    <Wrapper style={styles.header}>
      <Content style={styles.brand}>
        <Box style={styles.logoWell}>
          <Image source={logo} style={styles.logo} accessibilityIgnoresInvertColors />
        </Box>
        <Text variant={TextVariant.Title}>{login.brand}</Text>
      </Content>
      <Content style={styles.intro}>
        <Text variant={TextVariant.Display} accessibilityRole="header">
          {login.title}
        </Text>
        <Text style={styles.subtitle}>{login.subtitle}</Text>
      </Content>
    </Wrapper>
  );
}

const styles = StyleSheet.create((theme) => ({
  header: {
    gap: theme.spacing.lg
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm + 2
  },
  logoWell: {
    width: theme.sizes.logo,
    height: theme.sizes.logo,
    borderRadius: theme.radius.lg,
    overflow: 'hidden'
  },
  logo: {
    width: theme.sizes.logo,
    height: theme.sizes.logo
  },
  intro: {
    gap: theme.spacing.sm
  },
  subtitle: {
    color: theme.colors.textMuted
  }
}));

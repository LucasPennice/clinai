import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { useSafeAreaInsets } from '@clinai/mobile-shared/components/SafeArea/Public/useSafeAreaInsets';
import { StatusBar } from '@clinai/mobile-shared/components/StatusBar/Public/StatusBar';
import { StatusBarStyle } from '@clinai/mobile-shared/components/StatusBar/Public/StatusBarStyle';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import {
  HEADER_CONTROL_SIZE,
  STUDIES_MAX_WIDTH
} from '@mobile/features/PatientStudies/_Constants/patientStudiesLayout';
import { PatientStudiesTestId } from '@mobile/features/PatientStudies/_Constants/patientStudiesTestIds';
import type { StudiesHeaderProps } from '@mobile/features/PatientStudies/_Types/StudiesHeaderProps';

const { studies } = getTranslations('studies');

function StudiesHeaderComponent(props: StudiesHeaderProps) {
  const { onBack } = props;
  const insets = useSafeAreaInsets();

  return (
    <Container style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <StatusBar style={StatusBarStyle.Dark} />
      <Content style={styles.row}>
        <Button
          testID={PatientStudiesTestId.BackButton}
          accessibilityLabel={studies.back}
          onPress={onBack}
          style={styles.back}
        >
          <Icon name={IconName.ChevronLeft} color="text" />
        </Button>
        <Text accessibilityRole="header" style={styles.title}>
          {studies.headerTitle}
        </Text>
      </Content>
    </Container>
  );
}

export const StudiesHeader = memo(StudiesHeaderComponent);

const styles = StyleSheet.create((theme) => ({
  header: {
    paddingHorizontal: theme.spacing.sm,
    paddingBottom: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border
  },
  row: {
    width: '100%',
    maxWidth: STUDIES_MAX_WIDTH,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  back: {
    width: HEADER_CONTROL_SIZE,
    height: HEADER_CONTROL_SIZE,
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: {
    ...theme.typography.label,
    fontSize: 17,
    color: theme.colors.text
  }
}));

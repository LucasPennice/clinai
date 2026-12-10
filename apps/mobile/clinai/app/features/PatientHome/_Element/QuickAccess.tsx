import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Wrapper } from '@clinai/mobile-shared/components/Layout/Public/Wrapper';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { PatientHomeTestId } from '@mobile/features/PatientHome/_Constants/patientHomeTestIds';
import { SectionLabel } from '@mobile/features/PatientHome/_Element/SectionLabel';
import type { QuickAccessProps } from '@mobile/features/PatientHome/_Types/QuickAccessProps';

const { patientHome } = getTranslations('patientHome');

function QuickAccessComponent(props: QuickAccessProps) {
  const { onOpenStudies } = props;

  return (
    <Container style={styles.section}>
      <SectionLabel>{patientHome.quickAccess}</SectionLabel>
      <Wrapper style={styles.grid}>
        <Button
          testID={PatientHomeTestId.StudiesButton}
          onPress={onOpenStudies}
          style={styles.tile}
        >
          <Icon name={IconName.Image} color="primary" />
          <Text variant={TextVariant.Label} style={styles.tileLabel}>
            {patientHome.myStudies}
          </Text>
        </Button>
      </Wrapper>
    </Container>
  );
}

export const QuickAccess = memo(QuickAccessComponent);

const styles = StyleSheet.create((theme) => ({
  section: {
    gap: 10
  },
  grid: {
    flexDirection: 'row',
    gap: 12
  },
  tile: {
    flexBasis: 0,
    flexGrow: 1,
    maxWidth: '50%',
    minHeight: theme.sizes.quickAccess,
    borderRadius: 14,
    backgroundColor: theme.colors.surfaceMuted,
    padding: 14,
    justifyContent: 'space-between'
  },
  tileLabel: {
    fontSize: 16
  }
}));

import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { PatientSummaryTestId } from '@mobile/features/PatientSummary/_Constants/patientSummaryTestIds';
import type { SummaryFooterProps } from '@mobile/features/PatientSummary/_Types/SummaryFooterProps';

const { summary } = getTranslations('summary');

function SummaryFooterComponent(props: SummaryFooterProps) {
  const { doctorName, hasDrafts, isPending, onApply, onConfirm } = props;
  const buttonStyles = styles.useVariants({ isPending });

  if (hasDrafts) {
    return (
      <Button
        testID={PatientSummaryTestId.ApplyCorrectionsButton}
        disabled={isPending}
        onPress={onApply}
        style={buttonStyles.button}
      >
        <Text style={styles.label}>{summary.applyCorrections}</Text>
      </Button>
    );
  }

  return (
    <Content style={styles.confirm}>
      <Button
        testID={PatientSummaryTestId.ConfirmButton}
        disabled={isPending}
        onPress={onConfirm}
        style={buttonStyles.button}
      >
        <Text style={styles.label}>{summary.confirm}</Text>
      </Button>
      <Text style={styles.hint}>{replaceTranslation(summary.doctorWillRead, [doctorName])}</Text>
    </Content>
  );
}

export const SummaryFooter = memo(SummaryFooterComponent);

const styles = StyleSheet.create((theme) => ({
  confirm: {
    gap: theme.spacing.sm
  },
  button: {
    height: theme.sizes.control,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    variants: {
      isPending: {
        true: { opacity: 0.6 },
        false: { opacity: 1 }
      }
    }
  },
  label: {
    ...theme.typography.button,
    color: theme.colors.onPrimary
  },
  hint: {
    ...theme.typography.caption,
    textAlign: 'center',
    color: theme.colors.textMuted
  }
}));

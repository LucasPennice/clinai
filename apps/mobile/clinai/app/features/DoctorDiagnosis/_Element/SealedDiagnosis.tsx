import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { FORM_MIN_WIDTH } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisLayout';
import { DoctorDiagnosisTestId } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisTestIds';
import type { SealedDiagnosisProps } from '@mobile/features/DoctorDiagnosis/_Types/SealedDiagnosisProps';
import { formatCodeOption } from '@mobile/features/DoctorDiagnosis/_Utils/formatCodeOption';
import { formatSealedStamp } from '@mobile/features/DoctorDiagnosis/_Utils/formatSealedStamp';
import { hasChestXray } from '@mobile/features/DoctorDiagnosis/_Utils/hasChestXray';
import { SealedFinding } from './SealedFinding';

const { doctorDiagnosis } = getTranslations('doctorDiagnosis');
const { sealed: copy } = doctorDiagnosis;

function SealedDiagnosisComponent(props: SealedDiagnosisProps) {
  const { diagnosis, studies, onViewAiAnalysis } = props;

  return (
    <Box testID={DoctorDiagnosisTestId.Sealed} style={styles.card}>
      <Box style={styles.stamp}>
        <Icon name={IconName.Lock} color="onSuccess" size={18} />
        <Box style={styles.stampTexts}>
          <Text testID={DoctorDiagnosisTestId.SealedStamp} style={styles.stampText}>
            {diagnosis.sealedAt ? formatSealedStamp(diagnosis.sealedAt) : ''}
          </Text>
          <Text style={styles.stampHint}>{copy.readOnly}</Text>
        </Box>
      </Box>
      <Box style={styles.block}>
        <Text style={styles.label}>{doctorDiagnosis.code.label}</Text>
        <Text testID={DoctorDiagnosisTestId.SealedCode} style={styles.value}>
          {formatCodeOption(diagnosis.icd10Code)}
        </Text>
      </Box>
      <Box style={styles.block}>
        <Text style={styles.label}>{copy.noteLabel}</Text>
        <Text style={diagnosis.note ? styles.value : styles.empty}>
          {diagnosis.note ?? copy.noNote}
        </Text>
      </Box>
      {studies.length > 0 && (
        <Box style={styles.block}>
          <Text style={styles.section}>{doctorDiagnosis.findings.title}</Text>
          {studies.map((study) => (
            <SealedFinding
              key={study.id}
              study={study}
              text={
                diagnosis.findings.find((finding) => finding.attachedStudyId === study.id)?.text ??
                null
              }
            />
          ))}
        </Box>
      )}
      {hasChestXray(studies) && (
        <Button
          testID={DoctorDiagnosisTestId.ViewAiAnalysis}
          accessibilityLabel={copy.viewAiAnalysis}
          onPress={onViewAiAnalysis}
          style={styles.action}
        >
          <Text style={styles.actionLabel}>{copy.viewAiAnalysis}</Text>
        </Button>
      )}
    </Box>
  );
}

export const SealedDiagnosis = memo(SealedDiagnosisComponent);

const styles = StyleSheet.create((theme) => ({
  card: {
    flexGrow: 2,
    flexShrink: 1,
    flexBasis: FORM_MIN_WIDTH,
    minWidth: 0,
    gap: 20,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.light
  },
  stamp: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.successSurface
  },
  stampTexts: {
    flexShrink: 1,
    gap: 2
  },
  stampText: {
    ...theme.typography.label,
    color: theme.colors.onSuccess
  },
  stampHint: {
    ...theme.typography.caption,
    color: theme.colors.onSuccess
  },
  block: {
    gap: theme.spacing.sm
  },
  label: {
    ...theme.typography.label,
    color: theme.colors.textMuted
  },
  section: {
    ...theme.typography.body,
    fontFamily: theme.typography.label.fontFamily,
    color: theme.colors.text
  },
  value: {
    ...theme.typography.body,
    color: theme.colors.text
  },
  empty: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  },
  action: {
    alignSelf: 'flex-end',
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  actionLabel: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.onPrimary
  }
}));

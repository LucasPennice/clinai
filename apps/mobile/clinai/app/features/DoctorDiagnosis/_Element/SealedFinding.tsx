import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { STUDY_TYPE_LABELS } from '@mobile/data/domain/studies/studyTypeLabels';
import { formatIsoDate } from '@mobile/data/utils/formatIsoDate';
import type { SealedFindingProps } from '@mobile/features/DoctorDiagnosis/_Types/SealedFindingProps';

const { doctorDiagnosis } = getTranslations('doctorDiagnosis');
const { findings: copy, sealed } = doctorDiagnosis;

function SealedFindingComponent(props: SealedFindingProps) {
  const { study, text } = props;

  return (
    <Box style={styles.finding}>
      <Text style={styles.label}>
        {replaceTranslation(copy.label, [STUDY_TYPE_LABELS[study.type]])}
      </Text>
      <Text style={styles.date}>
        {replaceTranslation(copy.studyDate, [formatIsoDate(study.studyDate)])}
      </Text>
      <Text style={text ? styles.text : styles.empty}>{text ?? sealed.noFindings}</Text>
    </Box>
  );
}

export const SealedFinding = memo(SealedFindingComponent);

const styles = StyleSheet.create((theme) => ({
  finding: {
    gap: theme.spacing.xs
  },
  label: {
    ...theme.typography.label,
    color: theme.colors.text
  },
  date: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  },
  text: {
    ...theme.typography.body,
    color: theme.colors.text
  },
  empty: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));

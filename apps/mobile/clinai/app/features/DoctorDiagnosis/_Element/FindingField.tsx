import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { STUDY_TYPE_LABELS } from '@mobile/data/domain/studies/studyTypeLabels';
import { formatIsoDate } from '@mobile/data/utils/formatIsoDate';
import { FINDING_INPUT_HEIGHT } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisLayout';
import { DoctorDiagnosisTestId } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisTestIds';
import type { FindingFieldProps } from '@mobile/features/DoctorDiagnosis/_Types/FindingFieldProps';
import { DiagnosisTextInput } from './DiagnosisTextInput';

const { doctorDiagnosis } = getTranslations('doctorDiagnosis');
const { findings: copy } = doctorDiagnosis;

function FindingFieldComponent(props: FindingFieldProps) {
  const { study, value, editable, onChange } = props;
  const label = replaceTranslation(copy.label, [STUDY_TYPE_LABELS[study.type]]);

  return (
    <Box style={styles.field}>
      <Box style={styles.heading}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.date}>
          {replaceTranslation(copy.studyDate, [formatIsoDate(study.studyDate)])}
        </Text>
      </Box>
      <DiagnosisTextInput
        testID={DoctorDiagnosisTestId.FindingInput}
        accessibilityLabel={label}
        placeholder={copy.placeholder}
        value={value}
        onChangeText={(text) => onChange(study.id, text)}
        editable={editable}
        multiline
        style={styles.input}
      />
    </Box>
  );
}

export const FindingField = memo(FindingFieldComponent);

const styles = StyleSheet.create((theme) => ({
  field: {
    gap: theme.spacing.sm
  },
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: theme.spacing.sm
  },
  label: {
    ...theme.typography.body,
    fontFamily: theme.typography.label.fontFamily,
    color: theme.colors.text
  },
  date: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  },
  input: {
    ...theme.typography.body,
    minHeight: FINDING_INPUT_HEIGHT,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
    textAlignVertical: 'top'
  }
}));

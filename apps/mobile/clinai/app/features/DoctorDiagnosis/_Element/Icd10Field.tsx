import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { useIcd10SearchQuery } from '@mobile/data/api/icd10/useIcd10SearchQuery';
import {
  CODE_COLUMN_WIDTH,
  CODE_SEARCH_DEBOUNCE_MS,
  CODE_SEARCH_MIN_LENGTH
} from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisLayout';
import { DoctorDiagnosisTestId } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisTestIds';
import { useDebouncedText } from '@mobile/features/DoctorDiagnosis/_Hooks/useDebouncedText';
import type { Icd10FieldProps } from '@mobile/features/DoctorDiagnosis/_Types/Icd10FieldProps';
import { formatCodeOption } from '@mobile/features/DoctorDiagnosis/_Utils/formatCodeOption';
import { DiagnosisTextInput } from './DiagnosisTextInput';

const { doctorDiagnosis } = getTranslations('doctorDiagnosis');
const { code: copy } = doctorDiagnosis;

function Icd10FieldComponent(props: Icd10FieldProps) {
  const { query, selected, editable, onChangeQuery, onPick } = props;
  const debouncedQuery = useDebouncedText(selected ? '' : query, CODE_SEARCH_DEBOUNCE_MS);
  const { suggestions, isSearching, isError } = useIcd10SearchQuery(debouncedQuery);
  const isSearchVisible = !selected && query.trim().length >= CODE_SEARCH_MIN_LENGTH;
  const isEmpty = !isSearching && !isError && suggestions.length === 0;

  return (
    <Box style={styles.field}>
      <Text style={styles.label}>{copy.label}</Text>
      <DiagnosisTextInput
        testID={DoctorDiagnosisTestId.CodeInput}
        nativeID={DoctorDiagnosisTestId.CodeInput}
        accessibilityLabel={copy.label}
        placeholder={copy.placeholder}
        value={query}
        onChangeText={onChangeQuery}
        editable={editable}
        autoCorrect={false}
        style={[styles.input, selected && styles.inputSelected]}
      />
      {isSearchVisible && (
        <Box testID={DoctorDiagnosisTestId.Suggestions} style={styles.suggestions}>
          {suggestions.map((code, index) => (
            <Button
              key={code.code}
              accessibilityLabel={formatCodeOption(code)}
              onPress={() => onPick(code)}
              style={[styles.option, index > 0 && styles.optionDivider]}
            >
              <Text style={styles.code}>{code.code}</Text>
              <Text style={styles.description}>{code.description}</Text>
            </Button>
          ))}
          {isSearching && suggestions.length === 0 && (
            <Text style={styles.status}>{copy.searching}</Text>
          )}
          {isError && <Text style={styles.status}>{copy.searchError}</Text>}
          {isEmpty && debouncedQuery === query && (
            <Text style={styles.status}>{copy.noResults}</Text>
          )}
        </Box>
      )}
      {!selected && query.trim().length > 0 && (
        <Text testID={DoctorDiagnosisTestId.CodeHint} style={styles.hint}>
          {copy.pickRequired}
        </Text>
      )}
    </Box>
  );
}

export const Icd10Field = memo(Icd10FieldComponent);

const styles = StyleSheet.create((theme) => ({
  field: {
    gap: theme.spacing.sm
  },
  label: {
    ...theme.typography.body,
    fontFamily: theme.typography.label.fontFamily,
    color: theme.colors.text
  },
  input: {
    ...theme.typography.body,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text
  },
  inputSelected: {
    borderWidth: 1.5,
    borderColor: theme.colors.primary
  },
  suggestions: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 10,
    overflow: 'hidden'
  },
  option: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14
  },
  optionDivider: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border
  },
  code: {
    ...theme.typography.label,
    width: CODE_COLUMN_WIDTH,
    color: theme.colors.text
  },
  description: {
    ...theme.typography.caption,
    fontSize: 15,
    flexShrink: 1,
    color: theme.colors.text
  },
  status: {
    ...theme.typography.caption,
    paddingVertical: 12,
    paddingHorizontal: 14,
    color: theme.colors.textMuted
  },
  hint: {
    ...theme.typography.caption,
    color: theme.colors.onWarning
  }
}));

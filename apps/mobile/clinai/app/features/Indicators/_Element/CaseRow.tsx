import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import {
  DATE_COLUMN_WIDTH,
  VALUE_COLUMN_WIDTH
} from '@mobile/features/Indicators/_Constants/indicatorsLayout';
import { IndicatorsTestId } from '@mobile/features/Indicators/_Constants/indicatorsTestIds';
import type { CaseRowProps } from '@mobile/features/Indicators/_Types/CaseRowProps';
import { formatCaseDate } from '@mobile/features/Indicators/_Utils/formatCaseDate';
import { formatCaseValue } from '@mobile/features/Indicators/_Utils/formatCaseValue';

const { indicators } = getTranslations('indicators');

function CaseRowComponent(props: CaseRowProps) {
  const { indicator, item, showPatient, showValue } = props;
  const { concordance } = item;

  return (
    <Box testID={IndicatorsTestId.CaseRow} style={styles.row}>
      <Box style={styles.cells}>
        <Text style={[styles.cell, styles.date]}>{formatCaseDate(item.startsAt)}</Text>
        <Text style={[styles.cell, styles.flex]}>{item.doctorName}</Text>
        {showPatient && (
          <Text testID={IndicatorsTestId.CasePatient} style={[styles.cell, styles.flex]}>
            {item.patientName ?? indicators.empty}
          </Text>
        )}
        <Text style={[styles.cell, styles.flex, styles.outcome]}>
          {indicators.outcomes[item.outcome]}
        </Text>
        {showValue && (
          <Text style={[styles.cell, styles.value]}>{formatCaseValue(indicator, item.value)}</Text>
        )}
      </Box>
      {concordance && (
        <Box style={styles.detail}>
          <Text style={styles.detailText}>
            {replaceTranslation(indicators.caseDiagnosis, [concordance.diagnosis])}
          </Text>
          {concordance.interpretation && (
            <Text style={styles.detailText}>
              {replaceTranslation(indicators.caseInterpretation, [concordance.interpretation])}
            </Text>
          )}
          {concordance.comment && (
            <Text style={styles.detailText}>
              {replaceTranslation(indicators.caseComment, [concordance.comment])}
            </Text>
          )}
        </Box>
      )}
    </Box>
  );
}

export const CaseRow = memo(CaseRowComponent);

const styles = StyleSheet.create((theme) => ({
  row: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingVertical: 12,
    gap: theme.spacing.sm
  },
  cells: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  cell: {
    ...theme.typography.body,
    fontSize: 15,
    paddingHorizontal: 20
  },
  date: {
    width: DATE_COLUMN_WIDTH
  },
  flex: {
    flex: 1
  },
  outcome: {
    fontFamily: theme.typography.label.fontFamily
  },
  value: {
    width: VALUE_COLUMN_WIDTH,
    textAlign: 'right'
  },
  detail: {
    paddingHorizontal: 20,
    gap: theme.spacing.xs
  },
  detailText: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  }
}));

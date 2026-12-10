import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { HEADER_CONTROL_SIZE } from '@mobile/features/PatientSummary/_Constants/patientSummaryLayout';
import { PatientSummaryTestId } from '@mobile/features/PatientSummary/_Constants/patientSummaryTestIds';
import type { StudiesRowProps } from '@mobile/features/PatientSummary/_Types/StudiesRowProps';
import { formatStudy } from '@mobile/features/PatientSummary/_Utils/formatStudy';

const { summary } = getTranslations('summary');

function StudiesRowComponent(props: StudiesRowProps) {
  const { studies, isEditable, onChange } = props;

  return (
    <Content testID={PatientSummaryTestId.Studies} style={styles.row}>
      <Content style={styles.texts}>
        <Text style={styles.label}>{summary.studies}</Text>
        {studies.length === 0 ? (
          <Text style={styles.text}>{summary.noStudies}</Text>
        ) : (
          studies.map((study) => (
            <Text key={study.id} style={styles.text}>
              {formatStudy(study)}
            </Text>
          ))
        )}
      </Content>
      {isEditable && (
        <Button
          testID={PatientSummaryTestId.ChangeStudiesButton}
          accessibilityLabel={`${summary.change} ${summary.studies}`}
          onPress={onChange}
          style={styles.action}
        >
          <Text style={styles.actionLabel}>{summary.change}</Text>
        </Button>
      )}
    </Content>
  );
}

export const StudiesRow = memo(StudiesRowComponent);

const styles = StyleSheet.create((theme) => ({
  row: {
    paddingVertical: theme.spacing.md - 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  texts: {
    flex: 1,
    gap: 2
  },
  label: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  },
  text: {
    ...theme.typography.body,
    color: theme.colors.text
  },
  action: {
    minHeight: HEADER_CONTROL_SIZE,
    justifyContent: 'center'
  },
  actionLabel: {
    ...theme.typography.label,
    color: theme.colors.primary
  }
}));

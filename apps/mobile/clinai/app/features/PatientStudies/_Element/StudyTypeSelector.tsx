import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { STUDY_TYPE_OPTIONS } from '@mobile/features/PatientStudies/_Constants/studyTypeOptions';
import { StudyTypeOption } from '@mobile/features/PatientStudies/_Element/StudyTypeOption';
import type { StudyTypeSelectorProps } from '@mobile/features/PatientStudies/_Types/StudyTypeSelectorProps';

const { studies } = getTranslations('studies');

function StudyTypeSelectorComponent(props: StudyTypeSelectorProps) {
  const { value, onChange } = props;

  return (
    <Content style={styles.field}>
      <Text style={styles.label}>{studies.typeLabel}</Text>
      <Content style={styles.options}>
        {STUDY_TYPE_OPTIONS.map(({ type, label }) => (
          <StudyTypeOption
            key={type}
            type={type}
            label={label}
            isSelected={type === value}
            onSelect={onChange}
          />
        ))}
      </Content>
    </Content>
  );
}

export const StudyTypeSelector = memo(StudyTypeSelectorComponent);

const styles = StyleSheet.create((theme) => ({
  field: {
    gap: theme.spacing.sm - 2
  },
  label: {
    ...theme.typography.label,
    color: theme.colors.text
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm
  }
}));

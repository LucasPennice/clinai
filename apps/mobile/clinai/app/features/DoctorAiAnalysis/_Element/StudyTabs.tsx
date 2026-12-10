import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { formatIsoDate } from '@mobile/data/utils/formatIsoDate';
import { DoctorAiAnalysisTestId } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisTestIds';
import type { StudyTabsProps } from '@mobile/features/DoctorAiAnalysis/_Types/StudyTabsProps';

const { doctorAiAnalysis } = getTranslations('doctorAiAnalysis');

function StudyTabsComponent(props: StudyTabsProps) {
  const { studies, selectedId, onSelect } = props;

  return (
    <Box style={styles.tabs}>
      {studies.map((study, index) => {
        const label = replaceTranslation(doctorAiAnalysis.studyTab, [
          formatIsoDate(study.studyDate)
        ]);
        const isSelected = study.attachedStudyId === selectedId;

        return (
          <Button
            key={study.attachedStudyId}
            testID={`${DoctorAiAnalysisTestId.StudyTab}-${index}`}
            accessibilityLabel={label}
            isSelected={isSelected}
            onPress={() => onSelect(study.attachedStudyId)}
            style={[styles.tab, isSelected && styles.selected]}
          >
            <Text style={isSelected ? styles.selectedLabel : styles.label}>{label}</Text>
          </Button>
        );
      })}
    </Box>
  );
}

export const StudyTabs = memo(StudyTabsComponent);

const styles = StyleSheet.create((theme) => ({
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm
  },
  tab: {
    minHeight: 44,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center'
  },
  selected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySurface
  },
  label: {
    ...theme.typography.label,
    color: theme.colors.text
  },
  selectedLabel: {
    ...theme.typography.label,
    color: theme.colors.onPrimarySurface
  }
}));

import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { PatientStudiesTestId } from '@mobile/features/PatientStudies/_Constants/patientStudiesTestIds';
import { STUDY_TYPE_LABELS } from '@mobile/features/PatientStudies/_Constants/studyTypeLabels';
import { StudyThumbnail } from '@mobile/features/PatientStudies/_Element/StudyThumbnail';
import type { PendingStudyRowProps } from '@mobile/features/PatientStudies/_Types/PendingStudyRowProps';

const { studies } = getTranslations('studies');

function PendingStudyRowComponent(props: PendingStudyRowProps) {
  const { pending } = props;

  return (
    <Content style={styles.row}>
      <StudyThumbnail isDocument={false} />
      <Content style={styles.texts}>
        <Text style={styles.title}>{STUDY_TYPE_LABELS[pending.type]}</Text>
        <Text testID={PatientStudiesTestId.UploadingLabel} style={styles.status}>
          {replaceTranslation(studies.uploading, [pending.percent])}
        </Text>
        <Content style={styles.track}>
          <Content style={[styles.bar, { width: `${pending.percent}%` }]} />
        </Content>
      </Content>
    </Content>
  );
}

export const PendingStudyRow = memo(PendingStudyRowComponent);

const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md - 4,
    gap: theme.spacing.md - 4,
    borderRadius: theme.radius.lg - 2,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface
  },
  texts: {
    flex: 1,
    gap: theme.spacing.xs
  },
  title: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.text
  },
  status: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  },
  track: {
    height: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceMuted,
    overflow: 'hidden'
  },
  bar: {
    height: 6,
    backgroundColor: theme.colors.primary
  }
}));

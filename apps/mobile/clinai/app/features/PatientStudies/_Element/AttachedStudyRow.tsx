import { memo } from 'react';
import { StudyFormat } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { HEADER_CONTROL_SIZE } from '@mobile/features/PatientStudies/_Constants/patientStudiesLayout';
import { PatientStudiesTestId } from '@mobile/features/PatientStudies/_Constants/patientStudiesTestIds';
import { STUDY_TYPE_LABELS } from '@mobile/features/PatientStudies/_Constants/studyTypeLabels';
import { StudyThumbnail } from '@mobile/features/PatientStudies/_Element/StudyThumbnail';
import type { AttachedStudyRowProps } from '@mobile/features/PatientStudies/_Types/AttachedStudyRowProps';
import { formatStudyDetails } from '@mobile/features/PatientStudies/_Utils/formatStudyDetails';

const { studies } = getTranslations('studies');

function AttachedStudyRowComponent(props: AttachedStudyRowProps) {
  const {
    study,
    isConfirmingRemoval,
    isRemoving,
    canRemove,
    onAskRemoval,
    onKeep,
    onConfirmRemoval
  } = props;

  return (
    <Content testID={`${PatientStudiesTestId.StudyRow}-${study.id}`} style={styles.row}>
      <Content style={styles.main}>
        <StudyThumbnail isDocument={study.mimeType === StudyFormat.Pdf} />
        <Content style={styles.texts}>
          <Text style={styles.title}>{STUDY_TYPE_LABELS[study.type]}</Text>
          <Text style={styles.details}>{formatStudyDetails(study)}</Text>
          <Text testID={PatientStudiesTestId.UploadedLabel} style={styles.status}>
            {studies.uploaded}
          </Text>
        </Content>
        {canRemove && !isConfirmingRemoval && (
          <Button
            testID={PatientStudiesTestId.RemoveButton}
            accessibilityLabel={studies.remove}
            onPress={() => onAskRemoval(study.id)}
            style={styles.remove}
          >
            <Icon name={IconName.Trash} color="textMuted" size={20} />
          </Button>
        )}
      </Content>
      {isConfirmingRemoval && (
        <Content style={styles.confirm}>
          <Text style={styles.question}>{studies.removeQuestion}</Text>
          <Content style={styles.confirmActions}>
            <Button testID={PatientStudiesTestId.KeepButton} onPress={onKeep} style={styles.keep}>
              <Text style={styles.keepLabel}>{studies.keep}</Text>
            </Button>
            <Button
              testID={PatientStudiesTestId.ConfirmRemoveButton}
              disabled={isRemoving}
              onPress={() => onConfirmRemoval(study.id)}
              style={styles.confirmRemove}
            >
              <Text style={styles.confirmRemoveLabel}>{studies.confirmRemove}</Text>
            </Button>
          </Content>
        </Content>
      )}
    </Content>
  );
}

export const AttachedStudyRow = memo(AttachedStudyRowComponent);

const styles = StyleSheet.create((theme) => ({
  row: {
    padding: theme.spacing.md - 4,
    gap: theme.spacing.md - 4,
    borderRadius: theme.radius.lg - 2,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface
  },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md - 4
  },
  texts: {
    flex: 1,
    minWidth: 0,
    gap: 2
  },
  title: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.text
  },
  details: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  },
  status: {
    ...theme.typography.label,
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.primary
  },
  remove: {
    width: HEADER_CONTROL_SIZE,
    height: HEADER_CONTROL_SIZE,
    alignItems: 'center',
    justifyContent: 'center'
  },
  confirm: {
    gap: theme.spacing.sm
  },
  question: {
    ...theme.typography.label,
    color: theme.colors.text
  },
  confirmActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm
  },
  keep: {
    flex: 1,
    height: HEADER_CONTROL_SIZE,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center'
  },
  keepLabel: {
    ...theme.typography.label,
    color: theme.colors.text
  },
  confirmRemove: {
    flex: 1,
    height: HEADER_CONTROL_SIZE,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.danger,
    alignItems: 'center',
    justifyContent: 'center'
  },
  confirmRemoveLabel: {
    ...theme.typography.label,
    color: theme.colors.onPrimary
  }
}));

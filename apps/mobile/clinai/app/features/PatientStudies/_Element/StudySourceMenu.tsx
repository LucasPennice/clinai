import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { PatientStudiesTestId } from '@mobile/features/PatientStudies/_Constants/patientStudiesTestIds';
import { FileSource } from '@mobile/data/device/FileSource';
import type { StudySourceMenuProps } from '@mobile/features/PatientStudies/_Types/StudySourceMenuProps';

const { studies } = getTranslations('studies');

const SOURCES = [
  {
    source: FileSource.Camera,
    label: studies.takePhoto,
    testID: PatientStudiesTestId.TakePhotoButton
  },
  {
    source: FileSource.Library,
    label: studies.choosePhoto,
    testID: PatientStudiesTestId.ChoosePhotoButton
  },
  {
    source: FileSource.Files,
    label: studies.chooseFile,
    testID: PatientStudiesTestId.ChooseFileButton
  }
];

function StudySourceMenuComponent(props: StudySourceMenuProps) {
  const { onPick, onCancel } = props;

  return (
    <Content style={styles.menu}>
      {SOURCES.map(({ source, label, testID }) => (
        <Button key={source} testID={testID} onPress={() => onPick(source)} style={styles.option}>
          <Text style={styles.optionLabel}>{label}</Text>
        </Button>
      ))}
      <Button
        testID={PatientStudiesTestId.CancelPickButton}
        onPress={onCancel}
        style={styles.option}
      >
        <Text style={styles.cancelLabel}>{studies.cancel}</Text>
      </Button>
    </Content>
  );
}

export const StudySourceMenu = memo(StudySourceMenuComponent);

const styles = StyleSheet.create((theme) => ({
  menu: {
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    overflow: 'hidden'
  },
  option: {
    height: theme.sizes.control - 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border
  },
  optionLabel: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.primary
  },
  cancelLabel: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.textMuted
  }
}));

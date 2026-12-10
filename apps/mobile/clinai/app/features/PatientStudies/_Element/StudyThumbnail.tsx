import { memo } from 'react';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { StyleSheet } from 'react-native-unistyles';
import { STUDY_THUMBNAIL_SIZE } from '@mobile/features/PatientStudies/_Constants/patientStudiesLayout';
import type { StudyThumbnailProps } from '@mobile/features/PatientStudies/_Types/StudyThumbnailProps';

const THUMBNAIL_ICON_SIZE = 26;

function StudyThumbnailComponent(props: StudyThumbnailProps) {
  const { isDocument } = props;

  return (
    <Content style={styles.thumbnail}>
      <Icon
        name={isDocument ? IconName.FileText : IconName.Image}
        color="onBrandSurface"
        size={THUMBNAIL_ICON_SIZE}
      />
    </Content>
  );
}

export const StudyThumbnail = memo(StudyThumbnailComponent);

const styles = StyleSheet.create((theme) => ({
  thumbnail: {
    width: STUDY_THUMBNAIL_SIZE,
    height: STUDY_THUMBNAIL_SIZE,
    borderRadius: theme.radius.md - 2,
    backgroundColor: theme.colors.brandSurface,
    alignItems: 'center',
    justifyContent: 'center'
  }
}));

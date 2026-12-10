import { memo } from 'react';
import { StudyFormat } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { Image, Linking, ScrollView, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { STUDY_TYPE_LABELS } from '@mobile/data/domain/studies/studyTypeLabels';
import { formatIsoDate } from '@mobile/data/utils/formatIsoDate';
import { DoctorAppointmentTestId } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentTestIds';
import { useStudyObjectUrl } from '@mobile/features/DoctorAppointment/_Hooks/useStudyObjectUrl';
import { useStudyZoom } from '@mobile/features/DoctorAppointment/_Hooks/useStudyZoom';
import type { StudyViewerProps } from '@mobile/features/DoctorAppointment/_Types/StudyViewerProps';
import { ViewerToolButton } from './ViewerToolButton';

const { doctorAppointment } = getTranslations('doctorAppointment');
const { viewer: copy } = doctorAppointment;

function StudyViewerComponent(props: StudyViewerProps) {
  const { study, onClose } = props;
  const { objectUrl, isLoading, isError } = useStudyObjectUrl(study.id);
  const zoom = useStudyZoom();
  const typeLabel = STUDY_TYPE_LABELS[study.type];
  const isPdf = study.mimeType === StudyFormat.Pdf;

  return (
    <Box testID={DoctorAppointmentTestId.StudyViewer} style={styles.overlay}>
      <Box style={styles.toolbar}>
        <Box style={styles.titles}>
          <Text style={styles.title}>{typeLabel}</Text>
          <Text style={styles.subtitle}>{formatIsoDate(study.studyDate)}</Text>
        </Box>
        {!isPdf && (
          <Box style={styles.tools}>
            <ViewerToolButton
              testID={DoctorAppointmentTestId.ZoomOut}
              icon={IconName.ZoomOut}
              label={copy.zoomOut}
              disabled={!zoom.canZoomOut}
              onPress={zoom.zoomOut}
            />
            <Button
              testID={DoctorAppointmentTestId.ZoomReset}
              accessibilityLabel={copy.zoomReset}
              onPress={zoom.resetZoom}
              style={styles.scale}
            >
              <Text style={styles.scaleLabel}>{`${Math.round(zoom.scale * 100)}%`}</Text>
            </Button>
            <ViewerToolButton
              testID={DoctorAppointmentTestId.ZoomIn}
              icon={IconName.ZoomIn}
              label={copy.zoomIn}
              disabled={!zoom.canZoomIn}
              onPress={zoom.zoomIn}
            />
          </Box>
        )}
        <ViewerToolButton
          testID={DoctorAppointmentTestId.ViewerClose}
          icon={IconName.Close}
          label={copy.close}
          onPress={onClose}
        />
      </Box>
      <View style={styles.stage} onLayout={zoom.onFrameLayout}>
        {isLoading && <Text style={styles.message}>{copy.loading}</Text>}
        {isError && <Text style={styles.message}>{copy.loadError}</Text>}
        {objectUrl && !isPdf && (
          <ScrollView style={styles.pan} contentContainerStyle={styles.panContent}>
            <ScrollView horizontal contentContainerStyle={styles.panContent}>
              <Image
                testID={DoctorAppointmentTestId.ViewerImage}
                accessibilityLabel={replaceTranslation(copy.imageLabel, [typeLabel])}
                source={{ uri: objectUrl }}
                resizeMode="contain"
                style={zoom.imageSize}
              />
            </ScrollView>
          </ScrollView>
        )}
        {objectUrl && isPdf && (
          <Box style={styles.pdf}>
            <Icon name={IconName.FileText} color="onBrandSurfaceMuted" size={48} />
            <Text style={styles.message}>{copy.pdfHint}</Text>
            <Button
              testID={DoctorAppointmentTestId.OpenPdf}
              accessibilityLabel={copy.openPdf}
              onPress={() => Linking.openURL(objectUrl)}
              style={styles.openPdf}
            >
              <Icon name={IconName.ExternalLink} color="onPrimary" size={18} />
              <Text style={styles.openPdfLabel}>{copy.openPdf}</Text>
            </Button>
          </Box>
        )}
      </View>
    </Box>
  );
}

export const StudyViewer = memo(StudyViewerComponent);

const styles = StyleSheet.create((theme) => ({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    _web: {
      position: 'fixed'
    },
    zIndex: 3,
    backgroundColor: theme.colors.mediaSurface
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.brandDivider
  },
  titles: {
    flex: 1,
    gap: 2
  },
  title: {
    ...theme.typography.label,
    color: theme.colors.onBrandSurface
  },
  subtitle: {
    ...theme.typography.caption,
    color: theme.colors.onBrandSurfaceMuted
  },
  tools: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  scale: {
    minWidth: 64,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.brandSurfaceActive
  },
  scaleLabel: {
    ...theme.typography.label,
    color: theme.colors.onBrandSurface
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  pan: {
    alignSelf: 'stretch'
  },
  panContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  message: {
    ...theme.typography.body,
    color: theme.colors.onBrandSurfaceMuted,
    textAlign: 'center'
  },
  pdf: {
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.xl
  },
  openPdf: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    height: 48,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary
  },
  openPdfLabel: {
    ...theme.typography.label,
    color: theme.colors.onPrimary
  }
}));

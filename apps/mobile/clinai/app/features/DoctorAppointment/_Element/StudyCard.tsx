import { memo } from 'react';
import { StudyFormat } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { STUDY_TYPE_LABELS } from '@mobile/data/domain/studies/studyTypeLabels';
import { formatIsoDate } from '@mobile/data/utils/formatIsoDate';
import { STUDY_THUMBNAIL_SIZE } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentLayout';
import type { StudyCardProps } from '@mobile/features/DoctorAppointment/_Types/StudyCardProps';

const { doctorAppointment } = getTranslations('doctorAppointment');
const { studies: copy } = doctorAppointment;

function StudyCardComponent(props: StudyCardProps) {
  const { study, onView } = props;
  const typeLabel = STUDY_TYPE_LABELS[study.type];

  return (
    <Box style={styles.card}>
      <Box style={styles.thumbnail}>
        <Icon
          name={study.mimeType === StudyFormat.Pdf ? IconName.FileText : IconName.Image}
          color="onBrandSurfaceMuted"
          size={32}
        />
      </Box>
      <Box style={styles.body}>
        <Text style={styles.type}>{typeLabel}</Text>
        <Text style={styles.meta}>
          {replaceTranslation(copy.uploaded, [formatIsoDate(study.studyDate)])}
        </Text>
        <Box style={styles.lock}>
          <Icon name={IconName.Lock} color="textMuted" size={14} />
          <Text style={styles.meta}>{copy.aiLocked}</Text>
        </Box>
        <Button
          accessibilityLabel={replaceTranslation(copy.viewNamed, [typeLabel])}
          onPress={() => onView(study)}
          style={styles.view}
        >
          <Text style={styles.viewLabel}>{copy.view}</Text>
        </Button>
      </Box>
    </Box>
  );
}

export const StudyCard = memo(StudyCardComponent);

const styles = StyleSheet.create((theme) => ({
  card: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.light
  },
  thumbnail: {
    width: STUDY_THUMBNAIL_SIZE,
    height: STUDY_THUMBNAIL_SIZE,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.mediaSurface
  },
  body: {
    flex: 1,
    gap: theme.spacing.xs
  },
  type: {
    ...theme.typography.label,
    color: theme.colors.text
  },
  meta: {
    fontFamily: theme.typography.caption.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.textMuted
  },
  lock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs
  },
  view: {
    alignSelf: 'flex-start',
    marginTop: theme.spacing.xs,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary
  },
  viewLabel: {
    ...theme.typography.label,
    color: theme.colors.primary
  }
}));

import { memo } from 'react';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorAppointmentTestId } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentTestIds';
import type { RecordNoticeProps } from '@mobile/features/DoctorAppointment/_Types/RecordNoticeProps';

function RecordNoticeComponent(props: RecordNoticeProps) {
  return (
    <Box style={styles.notice}>
      <Icon name={IconName.Alert} color="onWarning" size={18} />
      <Text testID={DoctorAppointmentTestId.Notice} style={styles.text}>
        {props.message}
      </Text>
    </Box>
  );
}

export const RecordNotice = memo(RecordNoticeComponent);

const styles = StyleSheet.create((theme) => ({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.warningSurface
  },
  text: {
    ...theme.typography.body,
    flexShrink: 1,
    color: theme.colors.onWarning
  }
}));

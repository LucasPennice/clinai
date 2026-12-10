import { memo } from 'react';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import type { StudiesNoticeProps } from '@mobile/features/PatientStudies/_Types/StudiesNoticeProps';

function StudiesNoticeComponent(props: StudiesNoticeProps) {
  const { message, testID } = props;

  return (
    <Content testID={testID} style={styles.notice}>
      <Text style={styles.message}>{message}</Text>
    </Content>
  );
}

export const StudiesNotice = memo(StudiesNoticeComponent);

const styles = StyleSheet.create((theme) => ({
  notice: {
    padding: theme.spacing.md - 4,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.dangerSurface
  },
  message: {
    ...theme.typography.caption,
    color: theme.colors.onDanger
  }
}));

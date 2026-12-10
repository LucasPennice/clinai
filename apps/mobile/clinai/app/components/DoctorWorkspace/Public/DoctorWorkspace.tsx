import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorSidebar } from '@mobile/components/DoctorSidebar/Public/DoctorSidebar';
import type { DoctorWorkspaceProps } from '@mobile/components/DoctorWorkspace/_Types/DoctorWorkspaceProps';

export function DoctorWorkspace(props: DoctorWorkspaceProps) {
  const { testID, children } = props;

  return (
    <Container testID={testID} style={styles.workspace}>
      <Box style={styles.sidebar}>
        <DoctorSidebar />
      </Box>
      <Box style={styles.main}>{children}</Box>
    </Container>
  );
}

const styles = StyleSheet.create((theme) => ({
  workspace: {
    flexGrow: 1,
    flexDirection: 'row',
    backgroundColor: theme.colors.background
  },
  sidebar: {
    _web: {
      position: 'sticky',
      top: 0,
      height: '100vh'
    }
  },
  main: {
    flex: 1
  }
}));

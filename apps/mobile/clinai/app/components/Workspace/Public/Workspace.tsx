import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { StyleSheet } from 'react-native-unistyles';
import { SidebarPanel } from '@mobile/components/Workspace/_Element/SidebarPanel';
import type { WorkspaceProps } from './types';

export function Workspace(props: WorkspaceProps) {
  const { testID, section, onSelectSection, children } = props;

  return (
    <Container testID={testID} style={styles.workspace}>
      <Box style={styles.sidebar}>
        <SidebarPanel section={section} onSelectSection={onSelectSection} />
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

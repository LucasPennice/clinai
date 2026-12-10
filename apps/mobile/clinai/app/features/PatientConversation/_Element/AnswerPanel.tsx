import { memo } from 'react';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { StyleSheet } from 'react-native-unistyles';
import { Composer } from '@mobile/features/PatientConversation/_Element/Composer';
import { DoneButton } from '@mobile/features/PatientConversation/_Element/DoneButton';
import { OptionChips } from '@mobile/features/PatientConversation/_Element/OptionChips';
import { ScaleOptions } from '@mobile/features/PatientConversation/_Element/ScaleOptions';
import { useAnswerComposer } from '@mobile/features/PatientConversation/_Hooks/useAnswerComposer';
import type { AnswerPanelProps } from '@mobile/features/PatientConversation/_Types/AnswerPanelProps';

function AnswerPanelComponent(props: AnswerPanelProps) {
  const { question, isPending, onAnswer, onAttach } = props;
  const composer = useAnswerComposer({ question, onAnswer });

  return (
    <Content style={styles.panel}>
      {composer.options.length > 0 && (
        <OptionChips
          options={composer.options}
          selectedIds={composer.selectedIds}
          isDisabled={isPending}
          onPress={composer.pressOption}
        />
      )}
      {composer.showsScale && <ScaleOptions isDisabled={isPending} onPress={composer.pressScale} />}
      {composer.showsDone && (
        <DoneButton
          isDisabled={isPending || !composer.canSubmitSelection}
          onPress={composer.submitSelection}
        />
      )}
      <Composer
        text={composer.text}
        isEnabled={composer.isTextEnabled && !isPending}
        canSend={composer.canSend && !isPending}
        onChangeText={composer.setText}
        onSend={composer.send}
        onAttach={onAttach}
      />
    </Content>
  );
}

export const AnswerPanel = memo(AnswerPanelComponent);

const styles = StyleSheet.create((theme) => ({
  panel: {
    gap: theme.spacing.md - 4
  }
}));

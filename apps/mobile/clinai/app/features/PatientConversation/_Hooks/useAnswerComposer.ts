import { CurrentQuestionKind, QuestionNodeType } from '@clinai/domain';
import { useState } from 'react';
import type { ChoiceOption } from '@mobile/features/PatientConversation/_Types/ChoiceOption';
import type { UseAnswerComposerParams } from '@mobile/features/PatientConversation/_Types/UseAnswerComposerParams';
import { hasOtherSelected } from '@mobile/features/PatientConversation/_Utils/hasOtherSelected';
import { toFollowUpChoices } from '@mobile/features/PatientConversation/_Utils/toFollowUpChoices';
import { toggleOptionSelection } from '@mobile/features/PatientConversation/_Utils/toggleOptionSelection';

export function useAnswerComposer(params: UseAnswerComposerParams) {
  const { question, onAnswer } = params;
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [text, setText] = useState('');

  const treeQuestion = question?.kind === CurrentQuestionKind.TreeNode ? question : null;
  const followUp = question?.kind === CurrentQuestionKind.AiFollowUp ? question : null;
  const treeOptions = treeQuestion?.options ?? [];
  const isMultiple = treeQuestion?.type === QuestionNodeType.MultipleSelection;
  const otherSelected = hasOtherSelected(selectedIds, treeOptions);
  const trimmed = text.trim();
  const isTextEnabled =
    followUp !== null || treeQuestion?.type === QuestionNodeType.Open || otherSelected;

  const options: ChoiceOption[] = followUp ? toFollowUpChoices(followUp.options) : treeOptions;

  const submitSelection = () => {
    if (!treeQuestion || selectedIds.length === 0) return;

    onAnswer({
      type: QuestionNodeType.MultipleSelection,
      nodeId: treeQuestion.nodeId,
      optionIds: selectedIds,
      ...(otherSelected && trimmed ? { otherText: trimmed } : {})
    });
  };

  const pressOption = (choice: ChoiceOption) => {
    if (followUp) {
      onAnswer({
        type: CurrentQuestionKind.AiFollowUp,
        followUpId: followUp.followUpId,
        text: choice.text
      });
      return;
    }

    const option = treeOptions.find(({ id }) => id === choice.id);

    if (!treeQuestion || !option) return;

    if (isMultiple) {
      setSelectedIds(toggleOptionSelection(selectedIds, option, treeOptions));
      return;
    }

    if (option.isOther) {
      setSelectedIds(otherSelected ? [] : [option.id]);
      return;
    }

    onAnswer({
      type: QuestionNodeType.SingleChoice,
      nodeId: treeQuestion.nodeId,
      optionId: option.id
    });
  };

  const pressScale = (value: number) => {
    if (!treeQuestion) return;

    onAnswer({ type: QuestionNodeType.Scale, nodeId: treeQuestion.nodeId, value });
  };

  const send = () => {
    if (!trimmed) return;

    if (followUp) {
      onAnswer({
        type: CurrentQuestionKind.AiFollowUp,
        followUpId: followUp.followUpId,
        text: trimmed
      });
      return;
    }

    if (!treeQuestion) return;

    if (treeQuestion.type === QuestionNodeType.Open) {
      onAnswer({ type: QuestionNodeType.Open, nodeId: treeQuestion.nodeId, text: trimmed });
      return;
    }

    if (isMultiple) {
      submitSelection();
      return;
    }

    const [otherId] = selectedIds;

    if (otherId) {
      onAnswer({
        type: QuestionNodeType.SingleChoice,
        nodeId: treeQuestion.nodeId,
        optionId: otherId,
        otherText: trimmed
      });
    }
  };

  return {
    options,
    selectedIds,
    text,
    setText,
    isTextEnabled,
    canSend: isTextEnabled && trimmed.length > 0,
    showsScale: treeQuestion?.type === QuestionNodeType.Scale,
    showsDone: isMultiple,
    canSubmitSelection: selectedIds.length > 0,
    pressOption,
    pressScale,
    submitSelection,
    send
  };
}

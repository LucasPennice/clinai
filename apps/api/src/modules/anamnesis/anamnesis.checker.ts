import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, CurrentQuestionKind, QuestionNodeType } from '@clinai/domain';
import { selectedOptionsOf } from './helpers/selectedOptionsOf.ts';
import type { TreeAnswer, TreeNode } from './types.ts';
import type { AnamnesisAnswerRequest } from '@clinai/api';

const invalidAnswer = () =>
  new BaseError(HttpStatus.UnprocessableEntity, AppErrorCode.INVALID_ANSWER_FOR_NODE);

const checkConversationStartedOrThrow = (started: boolean) => {
  if (!started) throw new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR);
};

const checkTreeAnswerOrThrow = (answer: AnamnesisAnswerRequest): TreeAnswer => {
  if (answer.type === CurrentQuestionKind.AiFollowUp) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.NO_PENDING_FOLLOW_UP);
  }

  return answer;
};

const checkCurrentNodeOrThrow = (node: TreeNode | undefined, answer: TreeAnswer): TreeNode => {
  if (!node || node.id !== answer.nodeId || node.type !== answer.type) throw invalidAnswer();

  return node;
};

const checkAnswerFitsNodeOrThrow = (node: TreeNode, answer: TreeAnswer) => {
  if (
    answer.type !== QuestionNodeType.SingleChoice &&
    answer.type !== QuestionNodeType.MultipleSelection
  ) {
    return;
  }

  const selected = selectedOptionsOf(node, answer);
  const requested = answer.type === QuestionNodeType.SingleChoice ? 1 : answer.optionIds.length;
  const hasExclusive = selected.some((option) => option.isExclusive);
  const hasOther = selected.some((option) => option.isOther);

  if (selected.length !== requested) throw invalidAnswer();
  if (hasExclusive && selected.length > 1) throw invalidAnswer();
  if (answer.otherText !== undefined && !hasOther) throw invalidAnswer();
};

const checkConversationOpenOrThrow = (isClosed: boolean) => {
  if (isClosed) throw new BaseError(HttpStatus.Conflict, AppErrorCode.PRE_CONSULTATION_CLOSED);
};

export const anamnesisChecker = {
  checkConversationStartedOrThrow,
  checkTreeAnswerOrThrow,
  checkCurrentNodeOrThrow,
  checkAnswerFitsNodeOrThrow,
  checkConversationOpenOrThrow
};

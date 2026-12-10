import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AiFollowUpStatus, AppErrorCode, QuestionNodeType } from '@clinai/domain';
import { selectedOptionsOf } from './helpers/selectedOptionsOf.ts';
import type {
  FollowUpAnswer,
  QuestionTreeGraph,
  StoredFollowUp,
  StoredMessage,
  TreeAnswer,
  TreeNode
} from './types.ts';

const invalidAnswer = () =>
  new BaseError(HttpStatus.UnprocessableEntity, AppErrorCode.INVALID_ANSWER_FOR_NODE);

const checkConversationStartedOrThrow = (started: boolean) => {
  if (!started) throw new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR);
};

const noPendingFollowUp = () =>
  new BaseError(HttpStatus.Conflict, AppErrorCode.NO_PENDING_FOLLOW_UP);

const internalError = () =>
  new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR);

const checkFollowUpAnswerOrThrow = (
  openFollowUp: StoredFollowUp | null,
  answer: FollowUpAnswer
): StoredFollowUp => {
  if (
    !openFollowUp ||
    openFollowUp.status !== AiFollowUpStatus.Asked ||
    openFollowUp.id !== answer.followUpId
  ) {
    throw noPendingFollowUp();
  }

  return openFollowUp;
};

const checkFailedFollowUpOrThrow = (openFollowUp: StoredFollowUp | null): StoredFollowUp => {
  if (openFollowUp?.status !== AiFollowUpStatus.Failed) throw noPendingFollowUp();

  return openFollowUp;
};

const checkRetryClaimedOrThrow = (followUpId: StoredFollowUp['id'] | null) => {
  if (!followUpId) throw noPendingFollowUp();

  return followUpId;
};

const checkInsertedOrThrow = <TValue>(value: TValue | null | undefined): TValue => {
  if (value === null || value === undefined) throw internalError();

  return value;
};

const checkFollowUpSourcesOrThrow = (props: {
  followUp: StoredFollowUp | null;
  tree: QuestionTreeGraph;
  messages: StoredMessage[];
}) => {
  const { followUp, tree, messages } = props;
  const node = followUp ? tree.get(followUp.questionNodeId) : undefined;
  const trigger = messages.find((message) => message.id === followUp?.triggerMessageId);

  if (!followUp || !node || !trigger) throw internalError();

  return { followUp, node, trigger };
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
  checkFollowUpAnswerOrThrow,
  checkFailedFollowUpOrThrow,
  checkRetryClaimedOrThrow,
  checkInsertedOrThrow,
  checkFollowUpSourcesOrThrow,
  checkCurrentNodeOrThrow,
  checkAnswerFitsNodeOrThrow,
  checkConversationOpenOrThrow
};

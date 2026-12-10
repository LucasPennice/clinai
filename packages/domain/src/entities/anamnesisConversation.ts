import type { AnamnesisMessage } from './anamnesisMessage.ts';
import type { PreConsultation } from './preConsultation.ts';
import type { QuestionNode, QuestionNodeOption, QuestionNodeType } from './questionTree.ts';

export enum CurrentQuestionKind {
  TreeNode = 'tree_node',
  AiFollowUp = 'ai_follow_up'
}

export enum PendingAiFollowUpStatus {
  Generating = 'generating',
  Failed = 'failed'
}

export enum AiFollowUpStatus {
  Generating = 'generating',
  Failed = 'failed',
  Asked = 'asked',
  Answered = 'answered',
  Skipped = 'skipped'
}

export interface AiFollowUpQuestion {
  id: string;

  preConsultationId: PreConsultation['id'];

  questionNodeId: QuestionNode['id'];

  text: string;

  options: string[];

  isPossibleAlarm: boolean;

  createdAt: string;
}

export type AnamnesisMessageDto = Pick<
  AnamnesisMessage,
  'id' | 'order' | 'sender' | 'kind' | 'text' | 'createdAt'
>;

export type QuestionNodeOptionDto = Pick<
  QuestionNodeOption,
  'id' | 'text' | 'isExclusive' | 'isOther'
>;

export interface TreeNodeQuestionDto {
  kind: CurrentQuestionKind.TreeNode;

  nodeId: QuestionNode['id'];

  type: QuestionNodeType;

  text: QuestionNode['text'];

  options: QuestionNodeOptionDto[];
}

export interface AiFollowUpQuestionDto {
  kind: CurrentQuestionKind.AiFollowUp;

  followUpId: AiFollowUpQuestion['id'];

  nodeId: QuestionNode['id'];

  text: AiFollowUpQuestion['text'];

  options: AiFollowUpQuestion['options'];
}

export type CurrentQuestionDto = TreeNodeQuestionDto | AiFollowUpQuestionDto;

export interface PendingAiFollowUpDto {
  nodeId: QuestionNode['id'];

  status: PendingAiFollowUpStatus;
}

export interface AnamnesisProgressDto {
  answered: number;

  total: number;
}

export interface AnamnesisConversationDto {
  preConsultationId: PreConsultation['id'];

  messages: AnamnesisMessageDto[];

  currentQuestion: CurrentQuestionDto | null;

  pendingFollowUp: PendingAiFollowUpDto | null;

  progress: AnamnesisProgressDto;

  acceptsText: boolean;

  isUrgent: PreConsultation['isUrgent'];

  isFinished: boolean;

  isClosed: boolean;
}

import type { z } from 'zod';
import type { AnamnesisAnswerRequest } from '@clinai/api';
import type {
  AiFollowUpStatus,
  AnamnesisMessageKind,
  AnamnesisMessageSender,
  CurrentQuestionKind,
  PreConsultation,
  QuestionNode,
  QuestionNodeOption,
  QuestionNodeType,
  QuestionTree,
  UrgencySource
} from '@clinai/domain';
import type { followUpOutputSchema } from './constants.ts';

export interface TreeOption {
  id: QuestionNodeOption['id'];
  position: number;
  text: string;
  nextNodeId: QuestionNode['id'] | null;
  isAlarmSymptom: boolean;
  isExclusive: boolean;
  isOther: boolean;
}

export interface TreeNode {
  id: QuestionNode['id'];
  text: string;
  type: QuestionNodeType;
  isInitial: boolean;
  nextNodeId: QuestionNode['id'] | null;
  options: TreeOption[];
}

export type QuestionTreeGraph = Map<TreeNode['id'], TreeNode>;

export interface StoredMessage {
  id: string;
  order: number;
  sender: AnamnesisMessageSender;
  kind: AnamnesisMessageKind;
  text: string;
  alarmSource: UrgencySource | null;
  questionNodeId: QuestionNode['id'] | null;
  clientMessageId: string | null;
  createdAt: Date;
}

export interface NewMessage {
  sender: AnamnesisMessageSender;
  kind: AnamnesisMessageKind;
  text: string;
  alarmSource?: UrgencySource;
  questionNodeId: QuestionNode['id'] | null;
  clientMessageId: string | null;
}

export type TreeAnswer = Exclude<AnamnesisAnswerRequest, { type: CurrentQuestionKind.AiFollowUp }>;

export type FollowUpAnswer = Extract<
  AnamnesisAnswerRequest,
  { type: CurrentQuestionKind.AiFollowUp }
>;

export interface StoredFollowUp {
  id: string;
  questionNodeId: QuestionNode['id'];
  triggerMessageId: StoredMessage['id'];
  resumeNodeId: QuestionNode['id'] | null;
  status: AiFollowUpStatus;
  question: string | null;
  options: string[] | null;
}

export interface AskedFollowUp extends StoredFollowUp {
  question: string;
  options: string[];
}

export interface NewFollowUp {
  preConsultationId: PreConsultation['id'];
  questionNodeId: QuestionNode['id'];
  triggerMessageId: StoredMessage['id'];
  resumeNodeId: QuestionNode['id'] | null;
}

export type FollowUpOutput = z.infer<typeof followUpOutputSchema>;

export interface ResolvedAnswer {
  text: string;
  nextNodeId: QuestionNode['id'] | null;
  isAlarm: boolean;
}

export interface ConversationContext {
  preConsultationId: PreConsultation['id'];
  questionTreeId: QuestionTree['id'];
  isUrgent: boolean;
  isClosed: boolean;
}

export interface RecordedAnswer {
  isFinished: boolean;
  becameUrgent: boolean;
  followUpId: StoredFollowUp['id'] | null;
}

export interface CompletedFollowUp {
  becameUrgent: boolean;
}

export interface ClaimedRetry {
  followUpId: StoredFollowUp['id'] | null;
}

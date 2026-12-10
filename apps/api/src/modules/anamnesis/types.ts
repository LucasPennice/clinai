import type { AnamnesisAnswerRequest } from '@clinai/api';
import type {
  AnamnesisMessageKind,
  AnamnesisMessageSender,
  CurrentQuestionKind,
  PreConsultation,
  QuestionNode,
  QuestionNodeOption,
  QuestionNodeType,
  QuestionTree
} from '@clinai/domain';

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
  questionNodeId: QuestionNode['id'] | null;
  clientMessageId: string | null;
  createdAt: Date;
}

export interface NewMessage {
  sender: AnamnesisMessageSender;
  kind: AnamnesisMessageKind;
  text: string;
  questionNodeId: QuestionNode['id'] | null;
  clientMessageId: string | null;
}

export type TreeAnswer = Exclude<AnamnesisAnswerRequest, { type: CurrentQuestionKind.AiFollowUp }>;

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
}

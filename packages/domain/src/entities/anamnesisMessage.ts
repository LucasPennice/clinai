import type { PreConsultation } from './preConsultation.ts';
import type { QuestionNode } from './questionTree.ts';

export enum AnamnesisMessageSender {
  Patient = 'patient',
  Tree = 'tree',
  Ai = 'ai'
}

export enum AnamnesisMessageKind {
  Question = 'question',
  Answer = 'answer',
  UrgentCareNotice = 'urgent_care_notice',
  ClosingNotice = 'closing_notice'
}

export interface AnamnesisMessage {
  id: string;

  preConsultationId: PreConsultation['id'];

  order: number;

  sender: AnamnesisMessageSender;

  kind: AnamnesisMessageKind;

  text: string;

  questionNodeId: QuestionNode['id'] | null;

  createdAt: string;
}

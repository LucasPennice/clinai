import type { PreConsultation } from './preConsultation.ts';
import type { QuestionNode } from './questionTree.ts';

export enum AnamnesisMessageSender {
  Patient = 'patient',
  Tree = 'tree',
  Ai = 'ai'
}

export interface AnamnesisMessage {
  id: string;

  preConsultationId: PreConsultation['id'];

  order: number;

  sender: AnamnesisMessageSender;

  text: string;

  questionNodeId: QuestionNode['id'] | null;

  createdAt: string;
}

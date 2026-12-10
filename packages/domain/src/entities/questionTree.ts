import type { Specialty } from './specialty.ts';

export enum QuestionTreeStatus {
  Draft = 'draft',
  Published = 'published',
  Archived = 'archived'
}

export enum QuestionNodeType {
  Open = 'open',
  MultipleChoice = 'multiple_choice',
  Scale = 'scale'
}

export interface QuestionTree {
  id: string;

  specialtyId: Specialty['id'];

  version: number;

  status: QuestionTreeStatus;
}

export interface QuestionNodeOption {
  id: string;

  text: string;

  nextNodeId: QuestionNode['id'] | null;

  isAlarmSymptom: boolean;
}

export interface QuestionNode {
  id: string;

  treeId: QuestionTree['id'];

  text: string;

  type: QuestionNodeType;

  isInitial: boolean;

  options: QuestionNodeOption[];
}

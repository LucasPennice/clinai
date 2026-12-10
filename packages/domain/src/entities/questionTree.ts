import type { Specialty } from './specialty.ts';

export enum QuestionTreeStatus {
  Draft = 'draft',
  Published = 'published',
  Archived = 'archived'
}

export enum QuestionNodeType {
  Open = 'open',
  SingleChoice = 'single_choice',
  MultipleSelection = 'multiple_selection',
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

  isExclusive: boolean;

  isOther: boolean;
}

export interface QuestionNode {
  id: string;

  treeId: QuestionTree['id'];

  text: string;

  type: QuestionNodeType;

  isInitial: boolean;

  nextNodeId: QuestionNode['id'] | null;

  options: QuestionNodeOption[];
}

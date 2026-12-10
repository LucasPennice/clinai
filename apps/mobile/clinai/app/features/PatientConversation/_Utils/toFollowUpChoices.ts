import type { ChoiceOption } from '@mobile/features/PatientConversation/_Types/ChoiceOption';

export const toFollowUpChoices = (options: string[]): ChoiceOption[] =>
  options.map((text) => ({ id: text, text }));

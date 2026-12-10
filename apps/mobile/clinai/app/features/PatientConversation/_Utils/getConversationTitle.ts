import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';

const { conversation } = getTranslations('conversation');

export const getConversationTitle = (specialtyName: string | undefined): string =>
  specialtyName
    ? replaceTranslation(conversation.title, [specialtyName])
    : conversation.titleWithoutSpecialty;

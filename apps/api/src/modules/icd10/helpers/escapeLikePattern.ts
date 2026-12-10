const LIKE_WILDCARDS = /[\\%_]/g;

export const escapeLikePattern = (text: string) => text.replace(LIKE_WILDCARDS, '\\$&');

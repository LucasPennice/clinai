import { errorMessages } from '@mobile/data/domain/errors/errorMessages';
import { getErrorCode } from '@mobile/data/domain/errors/getErrorCode';

export const getErrorMessage = (error: unknown) => errorMessages[getErrorCode(error)];

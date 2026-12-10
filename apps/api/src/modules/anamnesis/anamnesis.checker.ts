import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';

const checkConversationStartedOrThrow = (started: boolean) => {
  if (!started) throw new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR);
};

export const anamnesisChecker = { checkConversationStartedOrThrow };

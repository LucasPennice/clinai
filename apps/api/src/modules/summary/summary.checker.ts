import { BaseError, MAX_SUMMARY_CORRECTION_BATCHES } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, PreConsultationSummaryStatus } from '@clinai/domain';
import type { StoredSummary } from './types.ts';

const checkFoundOrThrow = (summary: StoredSummary | null): StoredSummary => {
  if (!summary) throw new BaseError(HttpStatus.NotFound, AppErrorCode.NOT_FOUND);

  return summary;
};

const checkNotConfirmedOrThrow = (summary: StoredSummary) => {
  if (summary.confirmedByPatientAt) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.SUMMARY_ALREADY_CONFIRMED);
  }
};

const checkReadyOrThrow = (summary: StoredSummary) => {
  if (summary.status !== PreConsultationSummaryStatus.Ready) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.SUMMARY_NOT_READY);
  }
};

const checkBatchesLeftOrThrow = (usedBatches: number) => {
  if (usedBatches >= MAX_SUMMARY_CORRECTION_BATCHES) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.SUMMARY_CORRECTION_LIMIT_REACHED);
  }
};

const isSameConfirmRequest = (summary: StoredSummary, clientRequestId: string) =>
  summary.confirmedByPatientAt !== null && summary.confirmRequestId === clientRequestId;

export const summaryChecker = {
  checkFoundOrThrow,
  checkNotConfirmedOrThrow,
  checkReadyOrThrow,
  checkBatchesLeftOrThrow,
  isSameConfirmRequest
};

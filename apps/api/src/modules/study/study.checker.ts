import { BaseError } from '@clinai/api';
import {
  HttpStatus,
  MAX_STUDIES_PER_PRE_CONSULTATION,
  MAX_STUDY_FILE_SIZE_BYTES
} from '@clinai/config';
import { AppErrorCode, type PreConsultation, type StudyFormat } from '@clinai/domain';
import type { StoredStudy } from './types.ts';

const checkFormatAcceptedOrThrow = (format: StudyFormat | null): StudyFormat => {
  if (!format) {
    throw new BaseError(HttpStatus.UnsupportedMediaType, AppErrorCode.STUDY_FORMAT_NOT_ACCEPTED);
  }

  return format;
};

const checkNotRemovedOrThrow = (study: StoredStudy) => {
  if (study.deletedAt) throw new BaseError(HttpStatus.Gone, AppErrorCode.STUDY_REMOVED);
};

const checkSizeOrThrow = (sizeBytes: number) => {
  if (sizeBytes > MAX_STUDY_FILE_SIZE_BYTES) {
    throw new BaseError(HttpStatus.PayloadTooLarge, AppErrorCode.STUDY_FILE_TOO_LARGE);
  }
};

const checkDateNotFutureOrThrow = (studyDate: string, today: string) => {
  if (studyDate > today) {
    throw new BaseError(HttpStatus.UnprocessableEntity, AppErrorCode.STUDY_DATE_IN_FUTURE);
  }
};

const checkBelowLimitOrThrow = (activeStudies: number) => {
  if (activeStudies >= MAX_STUDIES_PER_PRE_CONSULTATION) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.STUDY_LIMIT_REACHED);
  }
};

const isReplayOrThrow = (
  existing: StoredStudy | null,
  preConsultationId: PreConsultation['id']
) => {
  if (!existing) return false;

  if (existing.preConsultationId !== preConsultationId || existing.deletedAt) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.CONFLICT);
  }

  return true;
};

const checkFoundOrThrow = <T>(found: T | null): T => {
  if (!found) throw new BaseError(HttpStatus.NotFound, AppErrorCode.NOT_FOUND);

  return found;
};

const checkFoundInOrThrow = (
  study: StoredStudy | null,
  preConsultationId: PreConsultation['id'] | null
): StoredStudy => {
  if (!study || study.preConsultationId !== preConsultationId) {
    throw new BaseError(HttpStatus.NotFound, AppErrorCode.NOT_FOUND);
  }

  return study;
};

export const studyChecker = {
  checkNotRemovedOrThrow,
  checkFormatAcceptedOrThrow,
  checkSizeOrThrow,
  checkDateNotFutureOrThrow,
  checkBelowLimitOrThrow,
  isReplayOrThrow,
  checkFoundOrThrow,
  checkFoundInOrThrow
};

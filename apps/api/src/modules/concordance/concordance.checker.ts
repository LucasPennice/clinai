import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AiImageInterpretationStatus,
  AppErrorCode,
  DiagnosisStatus,
  StudyType
} from '@clinai/domain';
import type { EvaluableInterpretation } from './types.ts';

const checkSealedOrThrow = <T extends { status: DiagnosisStatus }>(diagnosis: T | null): T => {
  if (diagnosis?.status !== DiagnosisStatus.Sealed) {
    throw new BaseError(HttpStatus.Forbidden, AppErrorCode.AI_INTERPRETATION_LOCKED);
  }

  return diagnosis;
};

const checkEvaluableOrThrow = (interpretation: EvaluableInterpretation | null) => {
  if (!interpretation || interpretation.studyType !== StudyType.ChestXray) {
    throw new BaseError(HttpStatus.NotFound, AppErrorCode.NOT_FOUND);
  }

  if (interpretation.status !== AiImageInterpretationStatus.Completed) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.AI_INTERPRETATION_NOT_READY);
  }

  return interpretation;
};

const checkNotEvaluatedOrThrow = <T>(inserted: T | null): T => {
  if (!inserted) {
    throw new BaseError(HttpStatus.Conflict, AppErrorCode.CONCORDANCE_ALREADY_EVALUATED);
  }

  return inserted;
};

export const concordanceChecker = {
  checkSealedOrThrow,
  checkEvaluableOrThrow,
  checkNotEvaluatedOrThrow
};

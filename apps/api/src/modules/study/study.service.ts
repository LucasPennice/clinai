import { Readable } from 'node:stream';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AiImageInterpretationStatus,
  AppErrorCode,
  type AttachedStudy,
  type AttachedStudyForPatientDto,
  type PreConsultation,
  StudyType
} from '@clinai/domain';
import { now } from '@backend/infra/clock.ts';
import { decryptFile, decryptFileStream, encryptFile } from '@backend/infra/crypto.ts';
import type { Transaction } from '@backend/infra/db.ts';
import type { MedgemmaInterpretation } from '@backend/infra/medgemma.ts';
import {
  deleteObject,
  getObject,
  objectKeyFor,
  openObjectStream,
  putObject
} from '@backend/infra/r2.ts';
import { detectStudyFormat } from '@backend/utils/study/detectStudyFormat.ts';
import { toClinicDate } from '@backend/utils/clinicTime/toClinicDate.ts';
import { studyChecker } from './study.checker.ts';
import { studyRepository } from './study.repository.ts';
import type { AnalysisResult, RecordedAnalysis, StudyUpload } from './types.ts';

const ANALYZED_STUDY_TYPES = new Set([StudyType.ChestXray]);

interface AttachResult {
  study: AttachedStudyForPatientDto;
  isNew: boolean;
  needsAnalysis: boolean;
}

const attach = async (upload: StudyUpload, transaction: Transaction): Promise<AttachResult> => {
  const mimeType = studyChecker.checkFormatAcceptedOrThrow(detectStudyFormat(upload.content));
  studyChecker.checkSizeOrThrow(upload.content.length);
  studyChecker.checkDateNotFutureOrThrow(upload.studyDate, toClinicDate(now()));

  await studyRepository.lockPreConsultation(upload.preConsultationId, transaction);

  const existing = await studyRepository.lockStudy(upload.studyId, transaction);

  if (studyChecker.isReplayOrThrow(existing, upload.preConsultationId)) {
    const study = studyChecker.checkFoundOrThrow(
      await studyRepository.findForPatient(upload.studyId, transaction)
    );

    return { study, isNew: false, needsAnalysis: false };
  }

  studyChecker.checkBelowLimitOrThrow(
    await studyRepository.countActive(upload.preConsultationId, transaction)
  );

  const storageKey = objectKeyFor(`studies/${upload.preConsultationId}/${upload.studyId}`);
  const needsAnalysis = ANALYZED_STUDY_TYPES.has(upload.type);
  const study = await studyRepository.insert(
    {
      id: upload.studyId,
      preConsultationId: upload.preConsultationId,
      type: upload.type,
      studyDate: upload.studyDate,
      mimeType,
      sizeBytes: upload.content.length,
      storageKey,
      interpretationStatus: needsAnalysis
        ? AiImageInterpretationStatus.Pending
        : AiImageInterpretationStatus.Unsupported
    },
    transaction
  );

  await putObject(storageKey, encryptFile(upload.content));

  return { study, isNew: true, needsAnalysis };
};

const remove = async (
  preConsultationId: PreConsultation['id'],
  studyId: AttachedStudy['id'],
  transaction: Transaction
) => {
  const study = studyChecker.checkFoundInOrThrow(
    await studyRepository.lockStudy(studyId, transaction),
    preConsultationId
  );

  if (study.deletedAt) return { isNewRemoval: false };

  await studyRepository.markDeleted(studyId, now(), transaction);
  await deleteObject(study.storageKey);

  return { isNewRemoval: true };
};

const FAILED_ANALYSIS: AnalysisResult = {
  status: AiImageInterpretationStatus.Failed,
  model: null,
  modelVersion: null,
  interpretation: null
};

const readContent = async (storageKey: string) => {
  const stored = await getObject(storageKey);

  return stored ? decryptFile(stored) : null;
};

const openContent = async (storageKey: string) => {
  const stored = await openObjectStream(storageKey);

  if (!stored) throw new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR);

  return Readable.from(decryptFileStream(stored));
};

const toAnalysisResult = (interpretation: MedgemmaInterpretation | null): AnalysisResult =>
  interpretation
    ? {
        status: interpretation.status,
        model: interpretation.model,
        modelVersion: interpretation.modelVersion,
        interpretation: interpretation.interpretation
      }
    : FAILED_ANALYSIS;

const recordAnalysis = async (
  studyId: AttachedStudy['id'],
  interpretation: MedgemmaInterpretation | null,
  transaction: Transaction
): Promise<RecordedAnalysis | null> => {
  const study = await studyRepository.lockStudy(studyId, transaction);

  if (!study || study.deletedAt) return { isDiscarded: true, status: null };

  const result = toAnalysisResult(interpretation);
  const isSaved = await studyRepository.savePendingAnalysis(studyId, result, transaction);

  return isSaved ? { isDiscarded: false, status: result.status } : null;
};

const findActiveTypes = async (preConsultationIds: PreConsultation['id'][]) => {
  const studies = await studyRepository.listActiveTypes(preConsultationIds);

  const typesByPreConsultation = new Map<PreConsultation['id'], StudyType[]>();

  for (const { preConsultationId, type } of studies) {
    typesByPreConsultation.set(preConsultationId, [
      ...(typesByPreConsultation.get(preConsultationId) ?? []),
      type
    ]);
  }

  return typesByPreConsultation;
};

export const studyService = {
  findActiveTypes,
  listActive: studyRepository.listActive,
  attach,
  remove,
  findPendingAnalysis: studyRepository.findPendingAnalysis,
  readContent,
  openContent,
  findContentTarget: studyRepository.findContentTarget,
  recordAnalysis
};

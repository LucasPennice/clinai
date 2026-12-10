import { setTimeout as sleep } from 'node:timers/promises';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, type DoctorAiComparison } from '@clinai/domain';
import { tryCatch } from '@clinai/utils';
import { aiEgressService, type PseudonymizedSubject } from '@backend/modules/aiEgress/index.ts';
import { type AuditAction, auditService } from '@backend/modules/audit/index.ts';
import {
  type ComparisonInput,
  doctorAiComparisonService
} from '@backend/modules/doctorAiComparison/index.ts';
import { icd10Service } from '@backend/modules/icd10/index.ts';
import { patientService } from '@backend/modules/patient/index.ts';

const COMPARISON_ATTEMPTS = 3;

const COMPARISON_RETRY_BASE_DELAY_MS = 2_000;

const internalError = () =>
  new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR);

const buildRequest = async (input: ComparisonInput) => {
  const icd10 = await icd10Service.findByCode(input.icd10Code);

  return doctorAiComparisonService.buildGenerationRequest({
    icd10Code: input.icd10Code,
    icd10Description: icd10?.description ?? '',
    note: input.note,
    finding: input.finding,
    studyType: input.studyType,
    interpretation: input.interpretation
  });
};

const compareWithAttempts = async (input: ComparisonInput, subject: PseudonymizedSubject) => {
  const request = await buildRequest(input);

  for (let attempt = 1; attempt <= COMPARISON_ATTEMPTS; attempt += 1) {
    const [output, error] = await tryCatch(
      aiEgressService.generateStructured({
        ...request,
        preConsultationId: input.preConsultationId,
        subject
      })
    );

    if (!error) return output;

    console.error(
      `Doctor-AI comparison attempt ${attempt} failed for ${input.comparisonId}`,
      error
    );

    if (attempt < COMPARISON_ATTEMPTS) await sleep(COMPARISON_RETRY_BASE_DELAY_MS * attempt);
  }

  return null;
};

const recordAudit = (comparisonId: DoctorAiComparison['id'], action: AuditAction) =>
  auditService.record({
    userId: null,
    entityType: 'doctor_ai_comparison',
    entityId: comparisonId,
    action,
    ipAddress: null,
    device: null
  });

export const runDoctorAiComparison = async (comparisonId: DoctorAiComparison['id']) => {
  const input = await doctorAiComparisonService.findGenerationInput(comparisonId);

  if (!input) return;

  const subject = await patientService.findIdentity(input.patientId);

  if (!subject) throw internalError();

  const output = await compareWithAttempts(input, subject);
  const isSaved = output
    ? await doctorAiComparisonService.saveReady(comparisonId, output)
    : await doctorAiComparisonService.markFailed(comparisonId);

  if (!isSaved) return;

  await recordAudit(
    comparisonId,
    output ? 'doctor_ai_comparison_ready' : 'doctor_ai_comparison_failed'
  );
};

import { type PatientPreConsultationDto, PreConsultationStatus } from '@clinai/domain';

const STATUSES_WITH_ACCEPTED_CONSENT = [
  PreConsultationStatus.InProgress,
  PreConsultationStatus.Completed
];

export const findStudiesPreConsultationId = (preConsultations: PatientPreConsultationDto[]) =>
  preConsultations.find((preConsultation) =>
    STATUSES_WITH_ACCEPTED_CONSENT.includes(preConsultation.status)
  )?.id ?? null;

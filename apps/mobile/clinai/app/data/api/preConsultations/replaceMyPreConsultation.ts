import type { PatientPreConsultationDto } from '@clinai/domain';
import { queryClient } from '@mobile/data/api/query/queryClient';
import { preConsultationKeys } from './preConsultationKeys';

export const replaceMyPreConsultation = (updated: PatientPreConsultationDto) =>
  queryClient.setQueryData<PatientPreConsultationDto[]>(preConsultationKeys.mine(), (current) =>
    current?.map((preConsultation) =>
      preConsultation.id === updated.id ? updated : preConsultation
    )
  );

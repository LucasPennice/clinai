import type { AppointmentDiagnosisDto } from '@clinai/domain';
import { queryClient } from '@mobile/data/api/query/queryClient';
import { diagnosisKeys } from './diagnosisKeys';

export const storeDiagnosis = (appointmentDiagnosis: AppointmentDiagnosisDto) => {
  queryClient.setQueryData(
    diagnosisKeys.byAppointment(appointmentDiagnosis.appointmentId),
    appointmentDiagnosis
  );
};

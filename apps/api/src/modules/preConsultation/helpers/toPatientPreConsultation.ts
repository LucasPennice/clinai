import type { PatientPreConsultationDto } from '@clinai/domain';
import { isPreConsultationClosed } from '@backend/utils/preConsultation/isPreConsultationClosed.ts';
import { isPreConsultationEnabled } from '@backend/utils/preConsultation/isPreConsultationEnabled.ts';
import type { PatientPreConsultationRow } from '../types.ts';

export const toPatientPreConsultation = (
  row: PatientPreConsultationRow,
  at: Date
): PatientPreConsultationDto => {
  const timing = { appointmentStatus: row.appointmentStatus, startsAt: row.startsAt, at };

  return {
    id: row.id,
    appointmentId: row.appointmentId,
    startsAt: row.startsAt.toISOString(),
    doctorName: `${row.doctorFirstName} ${row.doctorLastName}`,
    specialtyName: row.specialtyName,
    status: row.status,
    isUrgent: row.isUrgent,
    isEnabled: isPreConsultationEnabled(timing),
    isClosed: isPreConsultationClosed(timing),
    summaryStatus: row.summaryStatus
  };
};

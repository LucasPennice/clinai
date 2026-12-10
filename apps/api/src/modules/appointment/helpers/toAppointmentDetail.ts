import type { AppointmentDetailDto } from '@clinai/domain';
import { isPreConsultationEnabled } from '@backend/utils/preConsultation/isPreConsultationEnabled.ts';
import type { AppointmentDetailRow } from '../types.ts';

export const toAppointmentDetail = (row: AppointmentDetailRow, at: Date): AppointmentDetailDto => ({
  appointment: {
    id: row.id,
    externalId: row.externalId,
    patientId: row.patientId,
    doctorId: row.doctorId,
    specialtyId: row.specialtyId,
    startsAt: row.startsAt.toISOString(),
    status: row.status,
    attentionStartedAt: row.attentionStartedAt?.toISOString() ?? null,
    attentionEndedAt: row.attentionEndedAt?.toISOString() ?? null
  },
  preConsultation:
    row.preConsultationId && row.preConsultationStatus
      ? {
          id: row.preConsultationId,
          status: row.preConsultationStatus,
          isEnabled: isPreConsultationEnabled({
            appointmentStatus: row.status,
            startsAt: row.startsAt,
            at
          })
        }
      : null,
  patientName: `${row.patientFirstName} ${row.patientLastName}`,
  doctorName: `${row.doctorFirstName} ${row.doctorLastName}`
});

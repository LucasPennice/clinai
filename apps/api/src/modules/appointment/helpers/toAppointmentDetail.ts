import type { AppointmentDetailDto } from '@clinai/domain';
import type { AppointmentDetailRow } from '../types.ts';

export const toAppointmentDetail = (row: AppointmentDetailRow): AppointmentDetailDto => ({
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
  patientName: `${row.patientFirstName} ${row.patientLastName}`,
  doctorName: `${row.doctorFirstName} ${row.doctorLastName}`
});

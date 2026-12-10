import type { DoctorAgendaAppointmentDto } from '@clinai/domain';
import type { AgendaDetails, AttendableAgendaRow } from '../types.ts';
import { ageOn } from './ageOn.ts';
import { toDoctorPreConsultationStatus } from './toDoctorPreConsultationStatus.ts';

interface AgendaClock {
  at: Date;
  today: string;
}

const reasonForVisitOf = (preConsultationId: string | null, details: AgendaDetails) =>
  preConsultationId
    ? (details.reasonsForVisit.get(preConsultationId) ??
      details.initialAnswers.get(preConsultationId) ??
      null)
    : null;

export const toAgendaAppointment = (
  row: AttendableAgendaRow,
  details: AgendaDetails,
  clock: AgendaClock
): DoctorAgendaAppointmentDto => ({
  appointmentId: row.appointmentId,
  startsAt: row.startsAt.toISOString(),
  patient: {
    fullName: `${row.patientFirstName} ${row.patientLastName}`,
    age: ageOn(row.patientBirthDate, clock.today)
  },
  reasonForVisit: reasonForVisitOf(row.preConsultationId, details),
  preConsultationStatus: toDoctorPreConsultationStatus(row, clock.at),
  isUrgent: row.isUrgent ?? false,
  urgencySource: row.isUrgent ? row.urgencySource : null,
  studyTypes: row.preConsultationId ? (details.studyTypes.get(row.preConsultationId) ?? []) : [],
  attentionStatus: row.status,
  attentionStartedAt: row.attentionStartedAt?.toISOString() ?? null,
  attentionEndedAt: row.attentionEndedAt?.toISOString() ?? null
});

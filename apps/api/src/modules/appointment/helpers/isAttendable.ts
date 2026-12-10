import { AppointmentStatus } from '@clinai/domain';
import type { AgendaRow, AttendableAgendaRow } from '../types.ts';

export const isAttendable = (row: AgendaRow): row is AttendableAgendaRow =>
  row.status !== AppointmentStatus.Cancelled;

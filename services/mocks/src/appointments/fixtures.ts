import { type AppointmentSchedule, scheduledStartsAt } from '@clinai/utils';
export enum ExternalAppointmentStatus {
  Scheduled = 'scheduled',
  InAttention = 'in_attention',
  Attended = 'attended',
  Cancelled = 'cancelled'
}

export interface ExternalDoctor {
  externalId: string;
  fullName: string;
  licenseNumber: string;
  specialty: string;
}

export interface ExternalPatient {
  hceId: string;
  firstName: string;
  lastName: string;
  dni: string;
  birthDate: string;
  sex: 'female' | 'male';
  phone: string;
}

export interface ExternalAppointment {
  externalId: string;
  patient: ExternalPatient;
  doctor: ExternalDoctor;
  startsAt: string;
  status: ExternalAppointmentStatus;
  attentionStartedAt: string | null;
  attentionEndedAt: string | null;
  updatedAt: string;
}

const CLINICA_MEDICA = 'clinica-medica';

export const doctors: ExternalDoctor[] = [
  {
    externalId: 'prof-01',
    fullName: 'Dra. Prueba Uno',
    licenseNumber: 'MP-00001',
    specialty: CLINICA_MEDICA
  },
  {
    externalId: 'prof-02',
    fullName: 'Dr. Prueba Dos',
    licenseNumber: 'MP-00002',
    specialty: CLINICA_MEDICA
  }
];

const patient = (
  index: number,
  firstName: string,
  sex: ExternalPatient['sex']
): ExternalPatient => ({
  hceId: `hce-000${index}`,
  firstName,
  lastName: 'Ficticio',
  dni: `9900000${index}`,
  birthDate: `19${60 + index * 4}-0${index}-15`,
  sex,
  phone: `+54 341 000-000${index}`
});

export const patients: ExternalPatient[] = [
  patient(1, 'Completa', 'female'),
  patient(2, 'Incompleta', 'male'),
  patient(3, 'Urgente', 'male'),
  patient(4, 'SinIniciar', 'female'),
  patient(5, 'Rechazo', 'female'),
  patient(6, 'Demo', 'male'),
  patient(7, 'OtroMedico', 'female')
];

interface AppointmentPlan {
  externalId: string;
  hceId: string;
  doctorId: string;
  schedule: AppointmentSchedule;
}

const APPOINTMENT_PLAN: AppointmentPlan[] = [
  { externalId: 'turno-1001', hceId: 'hce-0001', doctorId: 'prof-01', schedule: { todaySlot: 2 } },
  { externalId: 'turno-1002', hceId: 'hce-0002', doctorId: 'prof-01', schedule: { todaySlot: 3 } },
  { externalId: 'turno-1003', hceId: 'hce-0003', doctorId: 'prof-01', schedule: { todaySlot: 4 } },
  { externalId: 'turno-1004', hceId: 'hce-0004', doctorId: 'prof-01', schedule: { todaySlot: 5 } },
  { externalId: 'turno-1005', hceId: 'hce-0005', doctorId: 'prof-01', schedule: { todaySlot: 6 } },
  {
    externalId: 'turno-1006',
    hceId: 'hce-0006',
    doctorId: 'prof-01',
    schedule: { hoursFromNow: 20 }
  },
  { externalId: 'turno-2001', hceId: 'hce-0007', doctorId: 'prof-02', schedule: { todaySlot: 2 } }
];

export const buildAppointments = (now: Date): ExternalAppointment[] =>
  APPOINTMENT_PLAN.map((plan) => ({
    externalId: plan.externalId,
    patient: patients.find((candidate) => candidate.hceId === plan.hceId)!,
    doctor: doctors.find((candidate) => candidate.externalId === plan.doctorId)!,
    startsAt: scheduledStartsAt(now, plan.schedule).toISOString(),
    status: ExternalAppointmentStatus.Scheduled,
    attentionStartedAt: null,
    attentionEndedAt: null,
    updatedAt: now.toISOString()
  }));

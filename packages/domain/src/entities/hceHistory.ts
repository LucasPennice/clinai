import type { Appointment } from './appointment.ts';

export enum HceHistoryAvailability {
  Available = 'available',
  NotFound = 'not_found',
  Unavailable = 'unavailable'
}

export interface HceCondition {
  code: string;

  description: string;

  since: string;
}

export interface HceMedication {
  name: string;

  dose: string;

  frequency: string;
}

export interface HceAllergy {
  substance: string;

  reaction: string;
}

export interface HceSurgery {
  procedure: string;

  year: number;
}

export interface HceEncounter {
  date: string;

  specialty: string;

  reason: string;
}

export interface HceHistory {
  conditions: HceCondition[];

  medications: HceMedication[];

  allergies: HceAllergy[];

  surgeries: HceSurgery[];

  encounters: HceEncounter[];
}

export interface DoctorHceHistoryDto {
  appointmentId: Appointment['id'];

  availability: HceHistoryAvailability;

  history: HceHistory | null;

  consultedAt: string;
}

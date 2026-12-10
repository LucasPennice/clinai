import type { DoctorSummaryContent, SummaryAlarmSymptom } from '@clinai/domain';
import type { SummaryOutput } from '../types.ts';

export const toDoctorContent = (
  output: SummaryOutput,
  alarmSymptoms: SummaryAlarmSymptom[]
): DoctorSummaryContent => ({ ...output.doctorVersion, alarmSymptoms });

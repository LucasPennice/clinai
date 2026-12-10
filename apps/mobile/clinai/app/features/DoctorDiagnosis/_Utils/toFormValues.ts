import type { DiagnosisDto } from '@clinai/domain';
import type { DiagnosisFormValues } from '@mobile/features/DoctorDiagnosis/_Types/DiagnosisFormValues';
import { formatCodeOption } from './formatCodeOption';

export const toFormValues = (diagnosis: DiagnosisDto | null): DiagnosisFormValues => ({
  code: diagnosis?.icd10Code ?? null,
  codeQuery: diagnosis ? formatCodeOption(diagnosis.icd10Code) : '',
  note: diagnosis?.note ?? '',
  findings: Object.fromEntries(
    (diagnosis?.findings ?? []).map((finding) => [finding.attachedStudyId, finding.text])
  )
});

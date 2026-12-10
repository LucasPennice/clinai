import type { SaveDiagnosisDraftInput } from '@clinai/api';
import type { Icd10Code } from '@clinai/domain';
import type { DiagnosisFormValues } from '@mobile/features/DoctorDiagnosis/_Types/DiagnosisFormValues';

export const toDraftInput = (
  values: DiagnosisFormValues,
  code: Icd10Code
): SaveDiagnosisDraftInput => ({
  icd10Code: code.code,
  note: values.note.trim() || null,
  findings: Object.entries(values.findings)
    .map(([attachedStudyId, text]) => ({ attachedStudyId, text: text.trim() }))
    .filter((finding) => finding.text.length > 0)
});

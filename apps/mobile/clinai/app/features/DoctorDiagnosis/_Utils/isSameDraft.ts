import type { DiagnosisFormValues } from '@mobile/features/DoctorDiagnosis/_Types/DiagnosisFormValues';

const normalize = (values: DiagnosisFormValues) =>
  JSON.stringify({
    code: values.code?.code ?? null,
    note: values.note.trim(),
    findings: Object.entries(values.findings)
      .map(([studyId, text]) => [studyId, text.trim()])
      .filter(([, text]) => text.length > 0)
      .sort(([left], [right]) => left.localeCompare(right))
  });

export const isSameDraft = (left: DiagnosisFormValues, right: DiagnosisFormValues) =>
  normalize(left) === normalize(right);

import { useState } from 'react';
import type { AttachedStudy, DiagnosisDto, Icd10Code } from '@clinai/domain';
import type { DiagnosisFormValues } from '@mobile/features/DoctorDiagnosis/_Types/DiagnosisFormValues';
import { formatCodeOption } from '@mobile/features/DoctorDiagnosis/_Utils/formatCodeOption';
import { isSameDraft } from '@mobile/features/DoctorDiagnosis/_Utils/isSameDraft';
import { toFormValues } from '@mobile/features/DoctorDiagnosis/_Utils/toFormValues';

export function useDiagnosisForm(saved: DiagnosisDto | null) {
  const [values, setValues] = useState<DiagnosisFormValues>(() => toFormValues(saved));

  const changeCodeQuery = (codeQuery: string) =>
    setValues((current) => ({ ...current, codeQuery, code: null }));

  const pickCode = (code: Icd10Code) =>
    setValues((current) => ({ ...current, code, codeQuery: formatCodeOption(code) }));

  const changeNote = (note: string) => setValues((current) => ({ ...current, note }));

  const changeFinding = (studyId: AttachedStudy['id'], text: string) =>
    setValues((current) => ({ ...current, findings: { ...current.findings, [studyId]: text } }));

  return {
    values,
    isDirty: !isSameDraft(values, toFormValues(saved)),
    changeCodeQuery,
    pickCode,
    changeNote,
    changeFinding
  };
}

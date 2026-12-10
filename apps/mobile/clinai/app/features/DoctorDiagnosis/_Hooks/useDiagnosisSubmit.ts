import { useState } from 'react';
import { useSaveDiagnosisDraft } from '@mobile/data/api/diagnoses/useSaveDiagnosisDraft';
import { useSealDiagnosis } from '@mobile/data/api/diagnoses/useSealDiagnosis';
import { getErrorMessage } from '@mobile/data/domain/errors/getErrorMessage';
import type { DiagnosisSubmitOptions } from '@mobile/features/DoctorDiagnosis/_Types/DiagnosisSubmitOptions';
import { toDraftInput } from '@mobile/features/DoctorDiagnosis/_Utils/toDraftInput';

export function useDiagnosisSubmit(options: DiagnosisSubmitOptions) {
  const { appointmentId, values, needsSave, onSealed } = options;
  const saveDraft = useSaveDiagnosisDraft();
  const seal = useSealDiagnosis();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const handleError = (error: unknown) => setErrorMessage(getErrorMessage(error));

  const saveCurrent = async () => {
    if (values.code)
      await saveDraft.exec({ appointmentId, draft: toDraftInput(values, values.code) });
  };

  const sealSaved = async () => {
    if (needsSave) await saveCurrent();
    await seal.exec(appointmentId);
    onSealed();
  };

  const save = () => {
    setErrorMessage(null);
    saveCurrent().catch(handleError);
  };

  const confirm = () => {
    setIsConfirming(false);
    setErrorMessage(null);
    sealSaved().catch(handleError);
  };

  return {
    errorMessage,
    isConfirming,
    isSubmitting: saveDraft.isPending || seal.isPending,
    wasSaved: saveDraft.isSuccess,
    save,
    askConfirmation: () => setIsConfirming(true),
    cancelConfirmation: () => setIsConfirming(false),
    confirm
  };
}

import { useState } from 'react';
import { Platform } from 'react-native';
import { getTranslations } from '@clinai/i18n';
import { useUploadStudy } from '@mobile/data/api/studies/useUploadStudy';
import { createClientRequestId } from '@mobile/data/device/createClientRequestId';
import { errorMessages } from '@mobile/data/domain/errors/errorMessages';
import { getErrorMessage } from '@mobile/data/domain/errors/getErrorMessage';
import { FileSource } from '@mobile/data/device/FileSource';
import type { PendingUpload } from '@mobile/features/PatientStudies/_Types/PendingUpload';
import type { PickStudyFileResult } from '@mobile/features/PatientStudies/_Types/PickStudyFileResult';
import type { PickedStudyFile } from '@mobile/features/PatientStudies/_Types/PickedStudyFile';
import type { UseStudyUploadParams } from '@mobile/features/PatientStudies/_Types/UseStudyUploadParams';
import { checkStudyFile } from '@mobile/features/PatientStudies/_Utils/checkStudyFile';
import { pickStudyFile } from '@mobile/features/PatientStudies/_Utils/pickStudyFile';
import { toUploadPercent } from '@mobile/features/PatientStudies/_Utils/toUploadPercent';

const { studies } = getTranslations('studies');

export function useStudyUpload(params: UseStudyUploadParams) {
  const { preConsultationId, type, studyDate, dateError } = params;
  const uploadStudy = useUploadStudy();
  const [isChoosingSource, setIsChoosingSource] = useState(false);
  const [pending, setPending] = useState<PendingUpload | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const upload = (file: PickedStudyFile, date: string) => {
    const invalidFile = checkStudyFile(file);

    if (invalidFile) {
      setErrorMessage(errorMessages[invalidFile]);

      return;
    }

    setPending({ type, percent: 0 });
    uploadStudy
      .exec({
        preConsultationId,
        fields: { studyId: createClientRequestId(), type, studyDate: date },
        file,
        onProgress: (event) => setPending({ type, percent: toUploadPercent(event) })
      })
      .catch((error: unknown) => setErrorMessage(getErrorMessage(error)))
      .finally(() => setPending(null));
  };

  const pickFrom = (source: FileSource) => {
    setIsChoosingSource(false);

    if (!studyDate) return;

    const handlePicked = ({ file, isPermissionDenied }: PickStudyFileResult) => {
      if (isPermissionDenied) setErrorMessage(studies.permissionDenied);

      if (file) upload(file, studyDate);
    };
    const handleError = (error: unknown) => setErrorMessage(getErrorMessage(error));

    pickStudyFile(source).then(handlePicked).catch(handleError);
  };

  const requestPick = () => {
    const invalidDate = dateError();

    setErrorMessage(invalidDate);

    if (invalidDate) return;

    if (Platform.OS === 'web') {
      pickFrom(FileSource.Files);

      return;
    }

    setIsChoosingSource(true);
  };

  return {
    isChoosingSource,
    pending,
    errorMessage,
    requestPick,
    pickFrom,
    cancelPick: () => setIsChoosingSource(false),
    showError: setErrorMessage
  };
}

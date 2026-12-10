import { useState } from 'react';
import { AppErrorCode, StudyType } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { errorMessages } from '@mobile/data/domain/errors/errorMessages';
import { formatDateInput } from '@mobile/features/PatientStudies/_Utils/formatDateInput';
import { parseStudyDate } from '@mobile/features/PatientStudies/_Utils/parseStudyDate';
import { toLocalIsoDate } from '@mobile/features/PatientStudies/_Utils/toLocalIsoDate';

const { studies } = getTranslations('studies');

export function useNextStudyDraft() {
  const [type, setType] = useState(StudyType.ChestXray);
  const [dateInput, setDateInput] = useState('');

  const studyDate = parseStudyDate(dateInput);

  const dateError = () => {
    if (!studyDate) return studies.invalidDate;

    if (studyDate > toLocalIsoDate(new Date())) {
      return errorMessages[AppErrorCode.STUDY_DATE_IN_FUTURE];
    }

    return null;
  };

  return {
    type,
    setType,
    dateInput,
    changeDate: (text: string) => setDateInput(formatDateInput(text)),
    studyDate,
    dateError
  };
}

import { getTranslations } from '@clinai/i18n';
import { useState } from 'react';
import { useAcceptAiConsent } from '@mobile/data/api/preConsultations/useAcceptAiConsent';
import { useRejectAiConsent } from '@mobile/data/api/preConsultations/useRejectAiConsent';
import { createClientRequestId } from '@mobile/data/device/createClientRequestId';
import { getErrorMessage } from '@mobile/data/domain/errors/getErrorMessage';
import type { UseDecideAiConsentParams } from '@mobile/features/PatientConsent/_Types/UseDecideAiConsentParams';

const { consent } = getTranslations('consent');

export function useDecideAiConsent(params: UseDecideAiConsentParams) {
  const { preConsultationId, onAccepted, onRejected } = params;
  const [acceptRequestId] = useState(createClientRequestId);
  const [rejectRequestId] = useState(createClientRequestId);
  const acceptAiConsent = useAcceptAiConsent();
  const rejectAiConsent = useRejectAiConsent();

  const ignoreFailure = () => {};

  const accept = () => {
    rejectAiConsent.reset();
    acceptAiConsent
      .exec({
        preConsultationId,
        request: { clientRequestId: acceptRequestId, textVersion: consent.version }
      })
      .then(() => onAccepted(preConsultationId))
      .catch(ignoreFailure);
  };

  const reject = () => {
    acceptAiConsent.reset();
    rejectAiConsent
      .exec({ preConsultationId, request: { clientRequestId: rejectRequestId } })
      .then(onRejected)
      .catch(ignoreFailure);
  };

  const failure = acceptAiConsent.error ?? rejectAiConsent.error;

  return {
    accept,
    reject,
    isPending: acceptAiConsent.isPending || rejectAiConsent.isPending,
    errorMessage: failure ? getErrorMessage(failure) : undefined
  };
}

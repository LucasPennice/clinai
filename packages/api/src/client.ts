import axios from 'axios';
import { ClientPlatform } from '@clinai/domain';

import { AxiosHttpService } from './http/AxiosHttpService.ts';
import { createAppointmentRepository } from './repositories/appointment.repository.ts';
import { createAuthRepository } from './repositories/auth.repository.ts';
import { createAiAnalysisRepository } from './repositories/aiAnalysis.repository.ts';
import { createIndicatorsRepository } from './repositories/indicators.repository.ts';
import { createDiagnosisRepository } from './repositories/diagnosis.repository.ts';
import { createIcd10Repository } from './repositories/icd10.repository.ts';
import { createPreConsultationRepository } from './repositories/preConsultation.repository.ts';
import { createStudyRepository } from './repositories/study.repository.ts';
import { attachSessionInterceptors } from './session/attachSessionInterceptors.ts';
import { createAccessTokenRefresher } from './session/createAccessTokenRefresher.ts';
import { createSessionStarter } from './session/createSessionStarter.ts';
import type { SessionConfig } from './session/types.ts';

export interface ApiClientConfig {
  baseUrl: string;

  session: SessionConfig;
}

export const createApiClient = ({ baseUrl, session }: ApiClientConfig) => {
  const axiosConfig = {
    baseURL: baseUrl,
    withCredentials: session.platform === ClientPlatform.Web
  };

  const refreshAccessToken = createAccessTokenRefresher(
    createAuthRepository(new AxiosHttpService(axios.create(axiosConfig))),
    session
  );

  const instance = axios.create(axiosConfig);
  attachSessionInterceptors(instance, session.storage, refreshAccessToken);
  const http = new AxiosHttpService(instance);
  const authRepository = createAuthRepository(http);

  return {
    http,
    session: { refreshAccessToken, signIn: createSessionStarter(authRepository, session) },
    services: {
      auth: authRepository,
      appointments: createAppointmentRepository(http),
      preConsultations: createPreConsultationRepository(http),
      studies: createStudyRepository(http),
      icd10Codes: createIcd10Repository(http),
      diagnoses: createDiagnosisRepository(http),
      aiAnalysis: createAiAnalysisRepository(http),
      indicators: createIndicatorsRepository(http)
    }
  };
};

export type ApiClient = ReturnType<typeof createApiClient>;

import { env } from '../env.ts';
import { hasBearer, matchPath, sendJson, type MockHandler } from '../shared/http.ts';
import { state } from '../state.ts';
import { histories } from './fixtures.ts';

const HISTORY_PATH = /^\/hce\/v1\/patients\/([^/]+)\/history$/;

export const handleHce: MockHandler = async (request, response) => {
  const params = request.method === 'GET' ? matchPath(HISTORY_PATH, request.pathname) : undefined;

  if (!params) return false;

  if (!hasBearer(request, env.MOCK_HCE_API_KEY)) {
    sendJson(response, 401, { error: 'unauthorized', message: 'Invalid HCE API key' });
    return true;
  }

  if (state.hceDown) {
    sendJson(
      response,
      503,
      { error: 'service_unavailable', message: 'HCE is down' },
      { 'Retry-After': '30' }
    );
    return true;
  }

  const hceId = decodeURIComponent(params[0]!);
  const history = histories.find((candidate) => candidate.hceId === hceId);

  if (!history) {
    sendJson(response, 404, { error: 'patient_not_found', message: `No patient ${hceId}` });
    return true;
  }

  sendJson(response, 200, history);
  return true;
};

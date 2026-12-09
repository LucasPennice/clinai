import { env } from '../env.ts';
import { hasBearer, matchPath, sendJson, type MockHandler } from '../shared/http.ts';
import { state } from '../state.ts';

const LIST_PATH = /^\/appointments\/v1\/appointments$/;
const DETAIL_PATH = /^\/appointments\/v1\/appointments\/([^/]+)$/;

export const handleAppointments: MockHandler = async (request, response) => {
  if (request.method !== 'GET' || !request.pathname.startsWith('/appointments/v1/')) return false;

  if (!hasBearer(request, env.MOCK_APPOINTMENTS_API_KEY)) {
    sendJson(response, 401, { error: 'unauthorized', message: 'Invalid appointments API key' });
    return true;
  }

  if (matchPath(LIST_PATH, request.pathname)) {
    const doctorId = request.query.get('doctorId');
    const date = request.query.get('date');

    const appointments = state.appointments.filter(
      (appointment) =>
        (!doctorId || appointment.doctor.externalId === doctorId) &&
        (!date || appointment.startsAt.startsWith(date))
    );

    sendJson(response, 200, { appointments });
    return true;
  }

  const params = matchPath(DETAIL_PATH, request.pathname);
  const appointment = params
    ? state.appointments.find(
        (candidate) => candidate.externalId === decodeURIComponent(params[0]!)
      )
    : undefined;

  if (!appointment) {
    sendJson(response, 404, { error: 'appointment_not_found', message: 'Unknown appointment' });
    return true;
  }

  sendJson(response, 200, appointment);
  return true;
};

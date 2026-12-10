import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { handleAnthropic } from './anthropic/handler.ts';
import { handleAppointments } from './appointments/handler.ts';
import { handleControl } from './control/handler.ts';
import { env } from './env.ts';
import { handleHce } from './hce/handler.ts';
import { readRawBody, sendJson, type MockHandler, type MockRequest } from './shared/http.ts';

const handleHealth: MockHandler = async (request, response) => {
  if (request.method !== 'GET' || request.pathname !== '/health') return false;

  sendJson(response, 200, { ok: true });
  return true;
};

const handlers: MockHandler[] = [
  handleHealth,
  handleControl,
  handleHce,
  handleAppointments,
  handleAnthropic
];

const toMockRequest = async (request: IncomingMessage): Promise<MockRequest> => {
  const url = new URL(request.url ?? '/', 'http://mocks');

  return {
    method: request.method ?? 'GET',
    pathname: url.pathname,
    query: url.searchParams,
    headers: request.headers,
    rawBody: await readRawBody(request)
  };
};

const handle = async (request: IncomingMessage, response: ServerResponse) => {
  const mockRequest = await toMockRequest(request);

  for (const handler of handlers) {
    if (await handler(mockRequest, response)) return;
  }

  sendJson(response, 404, {
    error: 'not_found',
    message: `${mockRequest.method} ${mockRequest.pathname}`
  });
};

const handleFailure = (response: ServerResponse) => (error: Error) => {
  const status = error instanceof SyntaxError ? 400 : 500;

  sendJson(response, status, {
    error: status === 400 ? 'invalid_json' : 'mock_failure',
    message: error.message
  });
};

const server = createServer((request, response) => {
  handle(request, response).catch(handleFailure(response));
});

server.listen(env.MOCKS_PORT, env.MOCKS_HOST, () => {
  console.log(`Mocks listening on http://${env.MOCKS_HOST}:${env.MOCKS_PORT}`);
});

const shutdown = () => server.close(() => process.exit(0));

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

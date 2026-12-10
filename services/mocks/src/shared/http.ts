import type { IncomingMessage, ServerResponse } from 'node:http';

export interface MockRequest {
  method: string;
  pathname: string;
  query: URLSearchParams;
  headers: IncomingMessage['headers'];
  rawBody: string;
}

export type MockHandler = (request: MockRequest, response: ServerResponse) => Promise<boolean>;

export const readRawBody = async (request: IncomingMessage) => {
  const chunks: Buffer[] = [];

  for await (const chunk of request) chunks.push(chunk as Buffer);

  return Buffer.concat(chunks).toString('utf8');
};

export const parseJson = (rawBody: string): unknown =>
  rawBody.length > 0 ? JSON.parse(rawBody) : {};

export const sendJson = (
  response: ServerResponse,
  status: number,
  body: unknown,
  headers: Record<string, string> = {}
) => {
  response.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  response.end(JSON.stringify(body));
};

export const hasBearer = (request: MockRequest, token: string) =>
  request.headers.authorization === `Bearer ${token}`;

export const matchPath = (pattern: RegExp, pathname: string) => pattern.exec(pathname)?.slice(1);

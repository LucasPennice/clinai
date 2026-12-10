import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const MAESTRO_DIR = 'apps/mobile/clinai/e2e/Maestro';
const WEB_PORT = '8081';
const READY_TIMEOUT_MS = 120_000;
const READY_POLL_MS = 500;
const reportDir = process.env.E2E_REPORT_DIR;

if (existsSync('.env')) process.loadEnvFile('.env');

const apiUrl = `http://127.0.0.1:${process.env.API_PORT ?? '3000'}`;
const appUrl = `http://localhost:${WEB_PORT}`;
const mocksUrl = `http://${process.env.MOCKS_HOST ?? '127.0.0.1'}:${process.env.MOCKS_PORT ?? '4010'}`;

const isHealthy = (url) =>
  fetch(url).then(
    (response) => response.ok,
    () => false
  );

const waitUntilHealthy = async (url) => {
  const deadline = Date.now() + READY_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (await isHealthy(url)) return;

    await sleep(READY_POLL_MS);
  }

  throw new Error(`${url} did not answer within ${READY_TIMEOUT_MS / 1000}s`);
};

const runToExit = async (command, args, options = {}) => {
  const child = spawn(command, args, { stdio: 'inherit', ...options });
  const [code] = await once(child, 'exit');

  return code ?? 1;
};

const runOrExit = async (command, args, options) => {
  const code = await runToExit(command, args, options);

  if (code !== 0) process.exit(code);
};

const stop = async (service) => {
  if (service.exitCode !== null || service.signalCode !== null) return;

  service.kill('SIGTERM');
  await once(service, 'exit');
};

await runOrExit('npm', ['run', 'infra:up']);
await runOrExit('npm', ['run', 'db:setup']);
await runOrExit('npm', ['run', 'web:build', '-w', '@clinai/mobile']);

const mocks = spawn('npm', ['run', 'start', '-w', '@clinai/mocks'], { stdio: 'inherit' });
const api = spawn('npm', ['run', 'start:server', '-w', '@clinai/backend'], { stdio: 'inherit' });
const worker = spawn('npm', ['run', 'start:worker', '-w', '@clinai/backend'], { stdio: 'inherit' });
const web = spawn('npm', ['run', 'web:serve', '-w', '@clinai/mobile'], { stdio: 'inherit' });
const services = [mocks, api, worker, web];

let exitCode = 1;

try {
  await waitUntilHealthy(`${mocksUrl}/health`);
  await waitUntilHealthy(`${apiUrl}/health`);
  await waitUntilHealthy(appUrl);

  exitCode = await runToExit('maestro', [
    'test',
    '--headless',
    '--screen-size',
    '1280x800',
    MAESTRO_DIR,
    '-e',
    `APP_URL=${appUrl}`,
    '-e',
    `SEED_PASSWORD=${process.env.SEED_PASSWORD}`,
    '-e',
    `MOCKS_URL=${mocksUrl}`,
    ...(reportDir ? ['--format', 'JUNIT', '--output', `${reportDir}/maestro-junit.xml`] : [])
  ]);
} finally {
  await Promise.all(services.map(stop));
}

process.exit(exitCode);

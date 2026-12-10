import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const COLLECTION_PATH = 'postman/collections/ClinAI Tests';
const ENVIRONMENT_PATH = 'postman/environments/ClinAI Local.environment.yaml';
const FOLDERS = [
  '0. Setup',
  '#5 Mocks server',
  '#9 MedGemma service',
  '#6 Auth and authorization',
  '#7 Queues and worker',
  '#10 App base',
  '#12 Login by role and platform',
  '#19 CU-02 Consentimiento',
  '#21 CU-02 Conversación',
  '#22 CU-02 Repregunta',
  '#31 CU-16 Resumen',
  '#32 CU-04 Confirmación'
];
const AFTER_AI_EGRESS_CHECK_FOLDERS = ['#8 AI egress'];
const READY_TIMEOUT_MS = 60_000;
const READY_POLL_MS = 500;

if (existsSync('.env')) process.loadEnvFile('.env');

const mocksUrl = `http://${process.env.MOCKS_HOST ?? '127.0.0.1'}:${process.env.MOCKS_PORT ?? '4010'}`;
const medgemmaUrl = new URL(process.env.MEDGEMMA_URL ?? 'http://127.0.0.1:8001');
const apiUrl = `http://127.0.0.1:${process.env.API_PORT ?? '3000'}`;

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

const runToExit = async (command, args) => {
  const child = spawn(command, args, { stdio: 'inherit' });
  const [code] = await once(child, 'exit');

  return code ?? 1;
};

const runOrExit = async (command, args) => {
  const code = await runToExit(command, args);

  if (code !== 0) process.exit(code);
};

await runOrExit('npm', ['run', 'infra:up']);
await runOrExit('npm', ['run', 'db:setup']);

const stop = async (service) => {
  if (service.exitCode !== null || service.signalCode !== null) return;

  service.kill('SIGTERM');
  await once(service, 'exit');
};

const mocks = spawn('npm', ['run', 'start', '-w', '@clinai/mocks'], { stdio: 'inherit' });
const medgemma = spawn(
  'uv',
  [
    'run',
    '--directory',
    'services/medgemma',
    'uvicorn',
    'app.main:app',
    '--host',
    medgemmaUrl.hostname,
    '--port',
    medgemmaUrl.port
  ],
  { stdio: 'inherit', env: { ...process.env, MEDGEMMA_ADAPTER: 'mock' } }
);
const api = spawn('npm', ['run', 'start:server', '-w', '@clinai/backend'], { stdio: 'inherit' });
const worker = spawn('npm', ['run', 'start:worker', '-w', '@clinai/backend'], { stdio: 'inherit' });
const services = [mocks, medgemma, api, worker];

const runPostman = (folders) =>
  runToExit('postman', [
    'collection',
    'run',
    COLLECTION_PATH,
    '-e',
    ENVIRONMENT_PATH,
    '--env-var',
    `mocksUrl=${mocksUrl}`,
    '--env-var',
    `medgemmaUrl=${medgemmaUrl.origin}`,
    '--env-var',
    `baseUrl=${apiUrl}`,
    ...folders.flatMap((folder) => ['-i', folder])
  ]);

let exitCode = 1;

try {
  await waitUntilHealthy(`${mocksUrl}/health`);
  await waitUntilHealthy(new URL('/health', medgemmaUrl));
  await waitUntilHealthy(`${apiUrl}/health`);

  exitCode = await runToExit('npm', ['run', 'check:anthropic-sdk', '-w', '@clinai/mocks']);

  if (exitCode === 0) exitCode = await runPostman(FOLDERS);

  if (exitCode === 0) {
    exitCode = await runToExit('npm', ['run', 'check:ai-egress', '-w', '@clinai/backend']);
  }

  if (exitCode === 0) exitCode = await runPostman(AFTER_AI_EGRESS_CHECK_FOLDERS);
} finally {
  await Promise.all(services.map(stop));
}

process.exit(exitCode);

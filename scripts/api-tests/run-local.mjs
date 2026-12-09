import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const COLLECTION_PATH = 'postman/collections/ClinAI Tests';
const ENVIRONMENT_PATH = 'postman/environments/ClinAI Local.environment.yaml';
const FOLDERS = ['0. Setup', '#5 Mocks server'];
const READY_TIMEOUT_MS = 60_000;
const READY_POLL_MS = 500;

if (existsSync('.env')) process.loadEnvFile('.env');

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

const runToExit = async (command, args) => {
  const child = spawn(command, args, { stdio: 'inherit' });
  const [code] = await once(child, 'exit');

  return code ?? 1;
};

const mocks = spawn('npm', ['run', 'start', '-w', '@clinai/mocks'], { stdio: 'inherit' });

let exitCode = 1;

try {
  await waitUntilHealthy(`${mocksUrl}/health`);

  exitCode = await runToExit('npm', ['run', 'check:anthropic-sdk', '-w', '@clinai/mocks']);

  if (exitCode === 0) {
    exitCode = await runToExit('postman', [
      'collection',
      'run',
      COLLECTION_PATH,
      '-e',
      ENVIRONMENT_PATH,
      '--env-var',
      `mocksUrl=${mocksUrl}`,
      ...FOLDERS.flatMap((folder) => ['-i', folder])
    ]);
  }
} finally {
  mocks.kill('SIGTERM');
  await once(mocks, 'exit');
}

process.exit(exitCode);

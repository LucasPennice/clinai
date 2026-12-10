import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const COLLECTION_PATH = 'postman/collections/ClinAI Tests';
const ENVIRONMENT_PATH = 'postman/environments/ClinAI Local.environment.yaml';
const FOLDERS = [
  '0. Setup',
  '#5 Mocks server',
  '#9 MedGemma service',
  '#40 MedGemma preprocesamiento',
  '#6 Auth and authorization',
  '#7 Queues and worker',
  '#10 App base',
  '#12 Login by role and platform',
  '#43 CU-06 Agenda',
  '#19 CU-02 Consentimiento',
  '#21 CU-02 Conversación',
  '#22 CU-02 Repregunta',
  '#31 CU-16 Resumen',
  '#32 CU-04 Confirmación',
  '#38 CU-03 Estudios',
  '#41 CU-17 Análisis',
  '#47 CU-07 Ficha',
  '#48 CU-07 Visor',
  '#52 CU-08 Catálogo CIE-10',
  '#53 CU-08 Diagnóstico',
  '#57 CU-09 Comparación',
  '#58 CU-09 Concordancia'
];
const AFTER_AI_EGRESS_CHECK_FOLDERS = ['#8 AI egress'];
const SAMPLE_HISTORY_FOLDERS = ['#62 CU-12 Indicadores'];
const LOCAL_MODEL_DOWN_FOLDERS = ['#65 MedGemma local'];
const UNREACHABLE_LOCAL_MODEL_URL = 'http://127.0.0.1:9';
const READY_TIMEOUT_MS = 60_000;
const READY_POLL_MS = 500;

if (existsSync('.env')) process.loadEnvFile('.env');

const mocksUrl = `http://${process.env.MOCKS_HOST ?? '127.0.0.1'}:${process.env.MOCKS_PORT ?? '4010'}`;
const medgemmaUrl = new URL(process.env.MEDGEMMA_URL ?? 'http://127.0.0.1:8001');
const apiUrl = `http://127.0.0.1:${process.env.API_PORT ?? '3000'}`;
const r2Jurisdiction = process.env.R2_JURISDICTION ? `.${process.env.R2_JURISDICTION}` : '';
const r2Endpoint =
  process.env.R2_ENDPOINT ||
  `https://${process.env.R2_ACCOUNT_ID}${r2Jurisdiction}.r2.cloudflarestorage.com`;
const TOO_LARGE_STUDY_PATH = 'postman/fixtures/generated/too-large-study.jpg';
const TOO_LARGE_STUDY_BYTES = 21 * 1024 * 1024;
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const fixtureBase64 = (name) => readFileSync(`postman/fixtures/${name}`).toString('base64');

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

const tooLargeStudy = Buffer.alloc(TOO_LARGE_STUDY_BYTES);
tooLargeStudy.set(JPEG_SIGNATURE);
mkdirSync(dirname(TOO_LARGE_STUDY_PATH), { recursive: true });
writeFileSync(TOO_LARGE_STUDY_PATH, tooLargeStudy);

await runOrExit('npm', ['run', 'infra:up']);
await runOrExit('npm', ['run', 'db:setup']);

const stop = async (service) => {
  if (service.exitCode !== null || service.signalCode !== null) return;

  service.kill('SIGTERM');
  await once(service, 'exit');
};

const mocks = spawn('npm', ['run', 'start', '-w', '@clinai/mocks'], { stdio: 'inherit' });
const startMedgemma = (adapterEnv) =>
  spawn(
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
    { stdio: 'inherit', env: { ...process.env, ...adapterEnv } }
  );
let medgemma = startMedgemma({ MEDGEMMA_ADAPTER: 'mock' });
const startBackend = () => [
  spawn('npm', ['run', 'start:server', '-w', '@clinai/backend'], { stdio: 'inherit' }),
  spawn('npm', ['run', 'start:worker', '-w', '@clinai/backend'], { stdio: 'inherit' })
];
let backend = startBackend();
const services = () => [mocks, medgemma, ...backend];

const reportDir = process.env.API_TEST_REPORT_DIR;

const postmanArgs = (folders) => [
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
  '--env-var',
  `r2Endpoint=${r2Endpoint}`,
  '--env-var',
  `r2Bucket=${process.env.R2_BUCKET}`,
  '--env-var',
  `r2KeyPrefix=${process.env.R2_KEY_PREFIX ?? ''}`,
  '--env-var',
  `r2AccessKeyId=${process.env.R2_ACCESS_KEY_ID}`,
  '--env-var',
  `r2SecretAccessKey=${process.env.R2_SECRET_ACCESS_KEY}`,
  '--env-var',
  `scannedXrayPdf=${fixtureBase64('scanned-xray.pdf')}`,
  '--env-var',
  `textReportPdf=${fixtureBase64('text-report.pdf')}`,
  ...folders.flatMap((folder) => ['-i', folder])
];

const runPostmanWithReport = async (folders, phase) => {
  mkdirSync(reportDir, { recursive: true });

  const report = createWriteStream(`${reportDir}/postman-${phase}.log`);
  const child = spawn('postman', postmanArgs(folders), { stdio: ['inherit', 'pipe', 'inherit'] });

  child.stdout.on('data', (chunk) => {
    process.stdout.write(chunk);
    report.write(chunk);
  });

  const [code] = await once(child, 'exit');
  report.end();
  await once(report, 'finish');

  return code ?? 1;
};

const runPostman = (folders, phase) =>
  reportDir ? runPostmanWithReport(folders, phase) : runToExit('postman', postmanArgs(folders));

let exitCode = 1;

try {
  await waitUntilHealthy(`${mocksUrl}/health`);
  await waitUntilHealthy(new URL('/health', medgemmaUrl));
  await waitUntilHealthy(`${apiUrl}/health`);

  exitCode = await runToExit('npm', ['run', 'check:anthropic-sdk', '-w', '@clinai/mocks']);

  if (exitCode === 0) exitCode = await runPostman(FOLDERS, 'main');

  if (exitCode === 0) {
    exitCode = await runToExit('npm', ['run', 'check:study-uploads', '-w', '@clinai/backend']);
  }

  if (exitCode === 0) {
    exitCode = await runToExit('npm', ['run', 'check:study-analysis', '-w', '@clinai/backend']);
  }

  if (exitCode === 0) {
    exitCode = await runToExit('npm', ['run', 'check:agenda-audit', '-w', '@clinai/backend']);
  }

  if (exitCode === 0) {
    exitCode = await runToExit('npm', ['run', 'check:record-audit', '-w', '@clinai/backend']);
  }

  if (exitCode === 0) {
    exitCode = await runToExit('npm', ['run', 'check:study-viewer-audit', '-w', '@clinai/backend']);
  }

  if (exitCode === 0) {
    exitCode = await runToExit('npm', ['run', 'check:sealed-diagnosis', '-w', '@clinai/backend']);
  }

  if (exitCode === 0) {
    exitCode = await runToExit('npm', [
      'run',
      'check:doctor-ai-comparison',
      '-w',
      '@clinai/backend'
    ]);
  }

  if (exitCode === 0) {
    exitCode = await runToExit('npm', ['run', 'check:concordance', '-w', '@clinai/backend']);
  }

  if (exitCode === 0) {
    exitCode = await runToExit('npm', ['run', 'check:ai-egress', '-w', '@clinai/backend']);
  }

  if (exitCode === 0) exitCode = await runPostman(AFTER_AI_EGRESS_CHECK_FOLDERS, 'ai-egress');

  if (exitCode === 0) {
    await Promise.all(backend.map(stop));
    exitCode = await runToExit('npm', ['run', 'db:setup:sample-history']);
  }

  if (exitCode === 0) {
    backend = startBackend();
    await waitUntilHealthy(`${apiUrl}/health`);
    exitCode = await runPostman(SAMPLE_HISTORY_FOLDERS, 'sample-history');
  }

  if (exitCode === 0) {
    exitCode = await runToExit('npm', ['run', 'check:indicators-audit', '-w', '@clinai/backend']);
  }

  if (exitCode === 0) {
    await stop(medgemma);
    medgemma = startMedgemma({
      MEDGEMMA_ADAPTER: 'local',
      LOCAL_MODEL_URL: UNREACHABLE_LOCAL_MODEL_URL,
      LOCAL_MODEL_TOKEN: 'unreachable-local-model-token'
    });
    await waitUntilHealthy(new URL('/health', medgemmaUrl));
    exitCode = await runPostman(LOCAL_MODEL_DOWN_FOLDERS, 'local-model-down');
  }
} finally {
  await Promise.all(services().map(stop));
}

process.exit(exitCode);

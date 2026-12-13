import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const isLocal = process.argv.includes('--local');
const LOCAL_MODEL_DEADLINE_MS = 3_000;
const localModelUrl = process.env.LOCAL_MODEL_URL ?? 'http://127.0.0.1:8090';
const requiredVariables = isLocal
  ? ['DEMO_ANTHROPIC_API_KEY', 'LOCAL_MODEL_TOKEN']
  : ['DEMO_DOMAIN', 'DEMO_TUNNEL_TOKEN', 'DEMO_ANTHROPIC_API_KEY', 'LOCAL_MODEL_TOKEN'];

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const run = (command, args, env = {}) => {
  const result = spawnSync(command, args, { stdio: 'inherit', env: { ...process.env, ...env } });

  if (result.status !== 0) process.exit(result.status ?? 1);
};

const missing = requiredVariables.filter((name) => !process.env[name]);

if (missing.length > 0) fail(`Missing in .env: ${missing.join(', ')} (see infra/demo/README.md).`);

const urls = isLocal
  ? {
      web: `http://localhost:${process.env.DEMO_WEB_PORT ?? '8080'}`,
      api: `http://localhost:${process.env.DEMO_API_PORT ?? '3001'}`
    }
  : {
      web: `https://app.${process.env.DEMO_DOMAIN}`,
      api: `https://api.${process.env.DEMO_DOMAIN}`
    };

const isLocalModelUp = await fetch(new URL('/health', localModelUrl), {
  signal: AbortSignal.timeout(LOCAL_MODEL_DEADLINE_MS)
}).then(
  (response) => response.ok,
  () => false
);

if (!isLocalModelUp)
  fail(`MedGemma is not answering on ${localModelUrl}: run npm run medgemma:local-model first.`);

run('npm', ['run', 'web:build', '-w', '@clinai/mobile'], { EXPO_PUBLIC_API_URL: urls.api });

run(
  'docker',
  [
    'compose',
    '--profile',
    'demo',
    ...(isLocal ? [] : ['--profile', 'tunnel']),
    'up',
    '-d',
    '--build',
    '--wait'
  ],
  { DEMO_WEB_ORIGIN: urls.web, DEMO_COOKIE_SECURE: String(!isLocal) }
);

console.log(`Demo up: web ${urls.web}, API ${urls.api}`);

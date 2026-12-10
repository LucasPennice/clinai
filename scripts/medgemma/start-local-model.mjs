import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const DEFAULT_REPO = 'unsloth/medgemma-4b-it-GGUF:Q4_K_M';
const CONTEXT_TOKENS = '8192';
const modelUrl = new URL(process.env.LOCAL_MODEL_URL ?? 'http://127.0.0.1:8090');
const modelAlias = process.env.LOCAL_MODEL ?? 'medgemma-4b-it-Q4_K_M';
const repo = process.env.LOCAL_MODEL_HF_REPO ?? DEFAULT_REPO;
const apiKey = process.env.LOCAL_MODEL_TOKEN;

if (!apiKey) {
  console.error('LOCAL_MODEL_TOKEN is missing: set it in .env (see .env.example).');
  process.exit(1);
}

const isInstalled = spawnSync('llama-server', ['--version'], { stdio: 'ignore' }).status === 0;

if (!isInstalled) {
  console.error('llama-server is not installed. Install it with: brew install llama.cpp');
  process.exit(1);
}

console.log(`MedGemma ${repo} on ${modelUrl.origin} as ${modelAlias}`);
console.log('The first start downloads the weights (about 3.3 GB) into the llama.cpp cache.');

const server = spawn(
  'llama-server',
  [
    '-hf',
    repo,
    '--alias',
    modelAlias,
    '--ctx-size',
    CONTEXT_TOKENS,
    '--host',
    modelUrl.hostname,
    '--port',
    modelUrl.port
  ],
  { stdio: 'inherit', env: { ...process.env, LLAMA_API_KEY: apiKey } }
);

const [code] = await new Promise((resolve) => server.on('exit', (...args) => resolve(args)));

process.exit(code ?? 1);

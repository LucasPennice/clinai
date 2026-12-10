import { spawnSync } from 'node:child_process';

const isLocal = process.argv.includes('--local');

const run = (command, args) => spawnSync(command, args, { stdio: 'inherit' }).status ?? 1;

const checkStatus = run('docker', [
  'compose',
  '--profile',
  'demo',
  'exec',
  '-T',
  'api',
  'npm',
  'run',
  'demo:check',
  '-w',
  '@clinai/backend',
  '--',
  ...(isLocal ? ['--local'] : [])
]);

console.log('== The check used the demo patient: resetting the demo');

const resetStatus = run('node', ['scripts/demo/reset.mjs']);

console.log(checkStatus === 0 ? 'demo:check passed.' : 'demo:check FAILED: see the step above.');
process.exit(checkStatus === 0 ? resetStatus : checkStatus);

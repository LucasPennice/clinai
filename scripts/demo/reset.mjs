import { spawnSync } from 'node:child_process';

const RESET_MOCKS = `fetch('http://mocks:4010/__control/reset', { method: 'POST' }).then(
  (response) => process.exit(response.ok ? 0 : 1),
  () => process.exit(1)
)`;

const inApi = (args) =>
  spawnSync('docker', ['compose', '--profile', 'demo', 'exec', '-T', 'api', ...args], {
    stdio: 'inherit'
  }).status ?? 1;

const steps = [
  ['Mocks back to their fixtures', ['node', '-e', RESET_MOCKS]],
  [
    'Database back to the seed with the sample history',
    ['npm', 'run', 'db:setup:sample-history', '-w', '@clinai/backend']
  ]
];

for (const [name, args] of steps) {
  console.log(`== ${name}`);

  const status = inApi(args);

  if (status !== 0) {
    console.error(`demo:reset failed at "${name}". Is the demo up (npm run demo:up)?`);
    process.exit(status);
  }
}

console.log(
  'Demo reset: the demo patient has their appointment in 20 hours, the agenda of today is seeded.'
);

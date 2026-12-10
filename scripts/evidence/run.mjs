import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const LOCAL_HOSTS = ['127.0.0.1', 'localhost'];
const PHASES = [
  ['main', 'Colección principal (todas las carpetas por issue)'],
  ['ai-egress', '#8 Salida a la IA (después del chequeo de egreso)'],
  ['sample-history', '#62 Indicadores (sobre el historial ficticio)'],
  ['local-model-down', '#65 MedGemma local apagado']
];
const date = new Date().toISOString().slice(0, 10);
const dir = `docs/evidencia/${date}`;

const isLocal = (url) => LOCAL_HOSTS.includes(new URL(url).hostname);

for (const name of ['ANTHROPIC_BASE_URL', 'R2_ENDPOINT', 'HCE_BASE_URL']) {
  if (!process.env[name] || !isLocal(process.env[name])) {
    console.error(`${name} must point at the local mocks: the evidence only uses fictitious data.`);
    process.exit(1);
  }
}

const run = (script, env) =>
  spawnSync('npm', ['run', script], { stdio: 'inherit', env: { ...process.env, ...env } }).status ??
  1;

rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });

const apiStatus = run('test:api:local', { API_TEST_REPORT_DIR: dir });
const e2eStatus = run('e2e:web', { E2E_REPORT_DIR: dir });

const postmanTotals = (phase) => {
  const path = `${dir}/postman-${phase}.log`;

  if (!existsSync(path)) return null;

  const log = readFileSync(path, 'utf8');
  const row = (label) => {
    const match = log.match(new RegExp(`\\|\\s+${label}\\s+\\|\\s+(\\d+)\\s+\\|\\s+(\\d+)\\s+\\|`));
    return match ? { executed: Number(match[1]), failed: Number(match[2]) } : null;
  };

  return { requests: row('requests'), assertions: row('assertions') };
};

const maestroCases = () => {
  const path = `${dir}/maestro-junit.xml`;

  if (!existsSync(path)) return [];

  return [
    ...readFileSync(path, 'utf8').matchAll(
      /<testcase[^>]*name="([^"]+)"[^>]*?(\/>|>([\s\S]*?)<\/testcase>)/g
    )
  ].map((match) => ({ name: match[1], passed: !/<failure|<error/.test(match[3] ?? '') }));
};

const commit = spawnSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
const phases = PHASES.map(([phase, label]) => ({ label, totals: postmanTotals(phase) }));
const flows = maestroCases();
const allGreen =
  apiStatus === 0 &&
  e2eStatus === 0 &&
  flows.length > 0 &&
  flows.every((flow) => flow.passed) &&
  phases.every(({ totals }) => totals?.requests?.failed === 0 && totals.assertions?.failed === 0);

const cell = (totals) => (totals ? `${totals.executed} / ${totals.failed} fallidas` : 'sin datos');

writeFileSync(
  `${dir}/README.md`,
  [
    `# Corrida final de pruebas · ${date}`,
    '',
    `Commit \`${commit}\`. Resultado: **${allGreen ? 'todo en verde' : 'con fallas'}**.`,
    '',
    'Una sola corrida de `npm run evidence`: la colección completa de Postman contra la API, el worker, los mocks y el servicio MedGemma levantados localmente, y después todos los flujos de Maestro sobre la build web en Chromium. Todos los datos son ficticios (seed y mocks).',
    '',
    '## Postman',
    '',
    '| Fase | Requests | Assertions |',
    '|---|---|---|',
    ...phases.map(
      ({ label, totals }) =>
        `| ${label} | ${cell(totals?.requests)} | ${cell(totals?.assertions)} |`
    ),
    '',
    'Detalle de cada request y sus tests: `postman-<fase>.log`.',
    '',
    '## Maestro (web)',
    '',
    `${flows.filter((flow) => flow.passed).length} de ${flows.length} flujos en verde. Reporte JUnit: \`maestro-junit.xml\`.`,
    '',
    '| Flujo | Resultado |',
    '|---|---|',
    ...flows.map((flow) => `| ${flow.name} | ${flow.passed ? 'OK' : 'FALLA'} |`),
    ''
  ].join('\n')
);

console.log(`Evidence in ${dir}: ${allGreen ? 'all green' : 'with failures'}.`);
console.log(readdirSync(dir).join('\n'));
process.exit(allGreen ? 0 : 1);

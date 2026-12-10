import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const CLOUDFLARE_API = 'https://api.cloudflare.com/client/v4';
const PHASE = 'http_request_firewall_custom';
const RULE_REF = 'clinai_demo_ip_allowlist';
const DEADLINE_MS = 15_000;
const REQUIRED = ['DEMO_DOMAIN', 'DEMO_ALLOWED_IPS', 'CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ZONE_ID'];

const missing = REQUIRED.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(`Missing in .env: ${missing.join(', ')} (see infra/demo/README.md).`);
  process.exit(1);
}

const domain = process.env.DEMO_DOMAIN;
const allowedIps = process.env.DEMO_ALLOWED_IPS.split(',')
  .map((ip) => ip.trim())
  .filter(Boolean);
const zoneUrl = `${CLOUDFLARE_API}/zones/${process.env.CLOUDFLARE_ZONE_ID}`;

const rule = {
  ref: RULE_REF,
  description: 'ClinAI demo: only allowed IPs reach app and api',
  action: 'block',
  enabled: true,
  expression: `(http.host in {"app.${domain}" "api.${domain}"} and not ip.src in {${allowedIps.join(' ')}})`
};

const cloudflare = async (method, path, body) => {
  const response = await fetch(`${zoneUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(DEADLINE_MS)
  });
  const payload = await response.json();

  return { status: response.status, payload };
};

const failWith = ({ status, payload }) => {
  console.error(`Cloudflare answered ${status}: ${JSON.stringify(payload.errors ?? payload)}`);
  process.exit(1);
};

const entrypoint = await cloudflare('GET', `/rulesets/phases/${PHASE}/entrypoint`);

if (entrypoint.status === 404) {
  const created = await cloudflare('PUT', `/rulesets/phases/${PHASE}/entrypoint`, {
    rules: [rule]
  });

  if (!created.payload.success) failWith(created);
} else if (entrypoint.payload.success) {
  const ruleset = entrypoint.payload.result;
  const existing = (ruleset.rules ?? []).find((candidate) => candidate.ref === RULE_REF);
  const saved = existing
    ? await cloudflare('PATCH', `/rulesets/${ruleset.id}/rules/${existing.id}`, rule)
    : await cloudflare('POST', `/rulesets/${ruleset.id}/rules`, rule);

  if (!saved.payload.success) failWith(saved);
} else {
  failWith(entrypoint);
}

console.log(`Only ${allowedIps.join(', ')} reach app.${domain} and api.${domain}.`);

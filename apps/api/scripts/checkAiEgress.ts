import assert from 'node:assert/strict';
import { count, eq } from 'drizzle-orm';
import { z } from 'zod';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AiUsageSource } from '@clinai/domain';
import { db, sql } from '@backend/infra/db.ts';
import { env } from '@backend/infra/env.ts';
import { aiEgressService, type PseudonymizedSubject } from '@backend/modules/aiEgress/index.ts';
import { aiUsage, patients, users } from '@backend/schema/index.ts';

const SEED_PATIENT_HCE_ID = 'hce-0001';
const mocksOrigin = new URL(env.ANTHROPIC_BASE_URL).origin;

const clinicalSummarySchema = z.object({
  reason: z.string(),
  symptoms: z.array(z.string()),
  evolution: z.string(),
  medication: z.array(z.string()),
  history: z.array(z.string()),
  plainLanguageSummary: z.string()
});

const setScenario = async (scenario: string | null) => {
  const response = await fetch(`${mocksOrigin}/__control/anthropic`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ scenario })
  });

  assert.equal(response.status, 200, `mock scenario ${scenario} not set`);
};

const [record] = await db
  .select({
    firstName: users.firstName,
    lastName: users.lastName,
    email: users.email,
    dni: patients.dni,
    birthDate: patients.birthDate,
    phone: patients.phone,
    hceId: patients.hceId
  })
  .from(patients)
  .innerJoin(users, eq(users.id, patients.userId))
  .where(eq(patients.hceId, SEED_PATIENT_HCE_ID));

assert.ok(record, `seed patient ${SEED_PATIENT_HCE_ID} not found`);

const subject: PseudonymizedSubject = record;
const [day, month, year] = [
  record.birthDate.slice(8, 10),
  record.birthDate.slice(5, 7),
  record.birthDate.slice(0, 4)
];
const dottedDni = record.dni.replace(/^(\d{1,2})(\d{3})(\d{3})$/, '$1.$2.$3');

const anamnesis = [
  `Ficha de ${record.firstName} ${record.lastName} (${record.hceId}).`,
  `DNI ${dottedDni}, nacida el ${day}/${month}/${year} (${record.birthDate}).`,
  `Contacto: ${record.phone ?? ''}, ${record.email}.`,
  `${record.firstName} refiere dolor de garganta y fiebre desde el 6 de diciembre.`,
  `La Sra. ${record.lastName.toUpperCase()} tuvo un control el 2026-11-20 sin hallazgos.`
].join('\n');

const request = {
  source: AiUsageSource.ClinicalSummary,
  preConsultationId: null,
  subject,
  system: 'Sos un asistente que resume la anamnesis de una pre-consulta para el médico.',
  messages: [{ role: 'user' as const, content: anamnesis }],
  output: clinicalSummarySchema,
  maxTokens: 2048,
  effort: 'low' as const
};

const usageRows = async () => {
  const [row] = await db.select({ total: count() }).from(aiUsage);

  return row?.total ?? 0;
};

const expectServiceUnavailable = async (scenario: string) => {
  await setScenario(scenario);
  const failure = await aiEgressService.generateStructured(request).then(
    () => undefined,
    (error: unknown) => error
  );

  assert.ok(failure instanceof BaseError, `${scenario} should fail with a BaseError`);
  assert.equal(failure.httpStatus, HttpStatus.ServiceUnavailable);
};

const usageBefore = await usageRows();

const reset = await fetch(`${mocksOrigin}/__control/reset`, { method: 'POST' });
assert.equal(reset.status, 200, 'mock not reset');

const summary = await aiEgressService.generateStructured(request);

assert.ok(
  summary.plainLanguageSummary.startsWith(`${record.firstName} ${record.lastName}:`),
  `reidentified summary should address the patient, got: ${summary.plainLanguageSummary}`
);
assert.ok(!summary.plainLanguageSummary.includes('[PACIENTE]'));
assert.equal(await usageRows(), usageBefore + 1, 'usage of the summary should be recorded');

await expectServiceUnavailable('invalid_clinical_summary');
assert.equal(await usageRows(), usageBefore + 2, 'an invalid reply still records its usage');

await expectServiceUnavailable('overloaded');
assert.equal(await usageRows(), usageBefore + 2, 'a failed call records no usage');

await setScenario(null);
await sql.end();

console.log(
  'AI egress works against the mock: pseudonymized request, reidentified reply, usage recorded, failures as 503.'
);

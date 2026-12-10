import { readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { z } from 'zod';
import {
  createApiClient,
  type AnamnesisAnswerRequest,
  type ApiClient,
  type SessionConfig
} from '@clinai/api';
import { CLINIC_TIME_ZONE } from '@clinai/config';
import {
  AiImageInterpretationStatus,
  ClientPlatform,
  ConcordanceRating,
  CurrentQuestionKind,
  DoctorAiComparisonStatus,
  PendingAiFollowUpStatus,
  PreConsultationSummaryStatus,
  QuestionNodeType,
  StudyFormat,
  StudyType,
  type AiFollowUpQuestionDto,
  type AnamnesisConversationDto,
  type TreeNodeQuestionDto
} from '@clinai/domain';
import { tryCatch } from '@clinai/utils';
import { env } from '@backend/infra/env.ts';
import { fetchExternal } from '@backend/infra/fetchExternal.ts';
import { interpretStudyImage } from '@backend/infra/medgemma.ts';

const API_URL = 'http://127.0.0.1:3000';
const MOCKS_URL = 'http://mocks:4010';
const REAL_ANTHROPIC_HOST = 'api.anthropic.com';
const DEMO_PATIENT = { email: 'paciente6@clinai.test', hceId: 'hce-0006' };
const DEMO_DOCTOR = { email: 'medico1@clinai.test', externalId: 'prof-01' };
const CONSENT_TEXT_VERSION = '2026-12';
const APPOINTMENT_LEAD_MINUTES = 30;
const MINUTE_MS = 60_000;
const POLL_INTERVAL_MS = 2_000;
const POLL_TIMEOUT_MS = 180_000;
const HTTP_DEADLINE_MS = 15_000;
const SCALE_ANSWER = 4;
const OTHER_REASON = 'Tengo tos seca y un poco de fiebre desde hace tres días.';
const OPEN_ANSWER = 'No, nada más para agregar.';
const DIAGNOSIS = { icd10Code: 'J20.9', note: 'Bronquitis aguda, control en 7 días.' };
const STUDY_FINDING = 'Campos pulmonares sin consolidaciones.';
const XRAY_FIXTURE = new URL('./fixtures/public-chest-xray.png', import.meta.url);
const CLOUDFLARE_API = 'https://api.cloudflare.com/client/v4';
const IP_RULE_REF = 'clinai_demo_ip_allowlist';

const demoEnv = z
  .object({
    SEED_PASSWORD: z.string().min(12),
    DEMO_DOMAIN: z.string().optional(),
    CLOUDFLARE_API_TOKEN: z.string().optional(),
    CLOUDFLARE_ZONE_ID: z.string().optional()
  })
  .parse(process.env);
const isLocal = process.argv.includes('--local');

const memorySession = (platform: ClientPlatform): SessionConfig => {
  const tokens: { access?: string; refresh?: string } = {};

  return {
    platform,
    onSessionExpired: () => undefined,
    storage: {
      getAccessToken: () => tokens.access,
      setAccessToken: (token) => {
        tokens.access = token;
      },
      getRefreshToken: () => Promise.resolve(tokens.refresh),
      setRefreshToken: (token) => {
        tokens.refresh = token;
        return Promise.resolve();
      }
    }
  };
};

const signedIn = async (email: string, platform: ClientPlatform) => {
  const client = createApiClient({ baseUrl: API_URL, session: memorySession(platform) });
  await client.session.signIn({ email, password: demoEnv.SEED_PASSWORD });
  return client;
};

const waitFor = async <T>(read: () => Promise<T>, isDone: (value: T) => boolean) => {
  const deadline = Date.now() + POLL_TIMEOUT_MS;

  while (Date.now() < deadline) {
    const value = await read();

    if (isDone(value)) return value;

    await sleep(POLL_INTERVAL_MS);
  }

  throw new Error(`no answer within ${POLL_TIMEOUT_MS / 1000}s`);
};

const ensure: (condition: boolean, message: string) => asserts condition = (condition, message) => {
  if (!condition) throw new Error(message);
};

const newId = () => crypto.randomUUID();

const getJson = async (url: string, headers: Record<string, string> = {}) => {
  const response = await fetchExternal(url, { headers, deadlineMs: HTTP_DEADLINE_MS });
  return { response, body: await response.text() };
};

const clinicDay = (date: Date) => date.toLocaleDateString('en-CA', { timeZone: CLINIC_TIME_ZONE });

const checkClaudeIsReal = async () => {
  ensure(
    new URL(env.ANTHROPIC_BASE_URL).host === REAL_ANTHROPIC_HOST,
    `ANTHROPIC_BASE_URL is ${env.ANTHROPIC_BASE_URL}, not the real API`
  );
  return env.ANTHROPIC_BASE_URL;
};

const checkMedgemma = async () => {
  const image = await interpretStudyImage({
    studyType: StudyType.ChestXray,
    mediaType: StudyFormat.Png,
    data: await readFile(XRAY_FIXTURE)
  });
  ensure(image.status === AiImageInterpretationStatus.Completed, `status ${image.status}`);
  ensure(image.modelVersion !== 'mock', 'MedGemma answered from the mock');
  return `${image.model} ${image.modelVersion}`;
};

const checkTunnel = async () => {
  const domain = demoEnv.DEMO_DOMAIN;
  ensure(Boolean(domain), 'DEMO_DOMAIN is missing');
  const api = await getJson(`https://api.${domain}/health`);
  const web = await getJson(`https://app.${domain}/`);
  ensure(
    api.response.ok && api.response.headers.has('cf-ray'),
    `api answered ${api.response.status}`
  );
  ensure(
    web.response.ok && web.response.headers.has('cf-ray'),
    `app answered ${web.response.status}`
  );
  return `app.${domain} and api.${domain} answer through Cloudflare`;
};

const ipRuleSchema = z.object({
  result: z.object({
    rules: z.array(z.object({ ref: z.string(), enabled: z.boolean(), expression: z.string() }))
  })
});

const checkIpRule = async () => {
  const { DEMO_DOMAIN: domain, CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ZONE_ID: zone } = demoEnv;
  ensure(Boolean(domain && token && zone), 'CLOUDFLARE_API_TOKEN or CLOUDFLARE_ZONE_ID missing');
  const { response, body } = await getJson(
    `${CLOUDFLARE_API}/zones/${zone}/rulesets/phases/http_request_firewall_custom/entrypoint`,
    { Authorization: `Bearer ${token}` }
  );
  ensure(response.ok, `Cloudflare answered ${response.status}`);
  const rule = ipRuleSchema
    .parse(JSON.parse(body))
    .result.rules.find((candidate) => candidate.ref === IP_RULE_REF);
  ensure(rule?.enabled === true, `rule ${IP_RULE_REF} is missing or disabled`);
  ensure(
    rule.expression.includes(`app.${domain}`) && rule.expression.includes(`api.${domain}`),
    'the rule does not cover app and api'
  );
  return rule.expression;
};

const scheduleAppointment = async () => {
  const startsAt = new Date(Date.now() + APPOINTMENT_LEAD_MINUTES * MINUTE_MS);
  ensure(
    clinicDay(startsAt) === clinicDay(new Date()),
    `an appointment in ${APPOINTMENT_LEAD_MINUTES} minutes falls tomorrow in clinic time: run the check earlier in the day`
  );
  const response = await fetchExternal(`${MOCKS_URL}/__control/appointments/webhooks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'appointment.created',
      patientHceId: DEMO_PATIENT.hceId,
      doctorExternalId: DEMO_DOCTOR.externalId,
      startsAt: startsAt.toISOString()
    }),
    deadlineMs: HTTP_DEADLINE_MS
  });
  ensure(response.ok, `appointments mock answered ${response.status}`);
  return startsAt;
};

const findPreConsultation = async (patient: ApiClient, startsAt: Date) => {
  const isScheduled = (preConsultation: { startsAt: string }) =>
    new Date(preConsultation.startsAt).getTime() === startsAt.getTime();
  const list = await waitFor(
    () => patient.services.preConsultations.listMine(),
    (preConsultations) => preConsultations.some(isScheduled)
  );
  const preConsultation = list.find(isScheduled);
  ensure(preConsultation !== undefined, 'the new appointment has no pre-consultation');
  ensure(preConsultation.isEnabled, 'the pre-consultation is not enabled');
  return preConsultation;
};

const treeAnswer = (question: TreeNodeQuestionDto, otherUsed: boolean): AnamnesisAnswerRequest => {
  const base = { clientMessageId: newId(), nodeId: question.nodeId };
  const other = question.options.find((option) => option.isOther);
  const plain = question.options.filter((option) => !option.isOther);
  const exclusive = plain.find((option) => option.isExclusive);

  if (question.type === QuestionNodeType.Scale) {
    return { ...base, type: QuestionNodeType.Scale, value: SCALE_ANSWER };
  }

  if (question.type === QuestionNodeType.Open) {
    return { ...base, type: QuestionNodeType.Open, text: OPEN_ANSWER };
  }

  if (question.type === QuestionNodeType.MultipleSelection) {
    const option = exclusive ?? plain[0];
    ensure(option !== undefined, `node ${question.nodeId} has no options`);
    return { ...base, type: QuestionNodeType.MultipleSelection, optionIds: [option.id] };
  }

  const useOther = other !== undefined && !otherUsed;
  const option = useOther ? other : plain[0];
  ensure(option !== undefined, `node ${question.nodeId} has no options`);
  return {
    ...base,
    type: QuestionNodeType.SingleChoice,
    optionId: option.id,
    ...(useOther ? { otherText: OTHER_REASON } : {})
  };
};

const followUpAnswer = (question: AiFollowUpQuestionDto): AnamnesisAnswerRequest => ({
  type: CurrentQuestionKind.AiFollowUp,
  clientMessageId: newId(),
  followUpId: question.followUpId,
  text: question.options[0] ?? OPEN_ANSWER
});

const nextConversation = (patient: ApiClient, preConsultationId: string) =>
  waitFor(
    () => patient.services.preConsultations.getConversation(preConsultationId),
    (conversation) =>
      conversation.pendingFollowUp?.status !== PendingAiFollowUpStatus.Generating ||
      conversation.currentQuestion !== null
  );

const converse = async (patient: ApiClient, preConsultationId: string) => {
  const followUps: string[] = [];
  let otherUsed = false;
  let conversation: AnamnesisConversationDto = await nextConversation(patient, preConsultationId);

  while (!conversation.isFinished) {
    ensure(
      conversation.pendingFollowUp?.status !== PendingAiFollowUpStatus.Failed,
      'follow-up failed'
    );
    const question = conversation.currentQuestion;
    ensure(question !== null, 'the conversation stopped without a question');
    const answer =
      question.kind === CurrentQuestionKind.AiFollowUp
        ? followUpAnswer(question)
        : treeAnswer(question, otherUsed);

    if (question.kind === CurrentQuestionKind.AiFollowUp) followUps.push(question.text);
    if ('otherText' in answer) otherUsed = true;

    await patient.services.preConsultations.answer(preConsultationId, answer);
    conversation = await nextConversation(patient, preConsultationId);
  }

  ensure(otherUsed, 'no question offered "Otro"');
  ensure(followUps.length > 0, 'Claude asked no follow-up');
  return { conversation, followUps };
};

const uploadXray = async (patient: ApiClient, preConsultationId: string) => {
  const form = new FormData();
  form.append('studyId', newId());
  form.append('type', StudyType.ChestXray);
  form.append('studyDate', clinicDay(new Date()));
  form.append(
    'file',
    new Blob([await readFile(XRAY_FIXTURE)], { type: 'image/png' }),
    'public-chest-xray.png'
  );
  return patient.services.studies.upload(preConsultationId, form);
};

const confirmSummary = async (patient: ApiClient, preConsultationId: string) => {
  const summary = await waitFor(
    () => patient.services.preConsultations.getSummary(preConsultationId),
    ({ status }) => status !== PreConsultationSummaryStatus.Generating
  );
  ensure(summary.status === PreConsultationSummaryStatus.Ready, `summary is ${summary.status}`);
  await patient.services.preConsultations.confirmSummary(preConsultationId, {
    clientRequestId: newId()
  });
  return summary.plainLanguageContent;
};

const sealDiagnosis = async (doctor: ApiClient, appointmentId: string, studyId: string) => {
  await doctor.services.diagnoses.saveDraft(appointmentId, {
    ...DIAGNOSIS,
    findings: [{ attachedStudyId: studyId, text: STUDY_FINDING }]
  });
  const sealed = await doctor.services.diagnoses.seal(appointmentId);
  ensure(sealed.diagnosis?.sealedAt != null, 'the diagnosis is not sealed');
  return sealed.diagnosis.icd10Code;
};

const waitForAnalysis = async (doctor: ApiClient, appointmentId: string, studyId: string) => {
  const isSettled = (status: string | undefined) =>
    status === DoctorAiComparisonStatus.Ready || status === DoctorAiComparisonStatus.Failed;
  const analysis = await waitFor(
    () => doctor.services.aiAnalysis.get(appointmentId),
    ({ studies }) =>
      isSettled(studies.find((study) => study.attachedStudyId === studyId)?.comparison?.status)
  );
  const study = analysis.studies.find((candidate) => candidate.attachedStudyId === studyId);
  ensure(study !== undefined, 'the study is missing from the analysis');
  ensure(
    study.interpretation.status === AiImageInterpretationStatus.Completed,
    `MedGemma interpretation is ${study.interpretation.status}`
  );
  ensure(study.comparison?.status === DoctorAiComparisonStatus.Ready, 'the comparison failed');
  return study;
};

const steps: { name: string; run: () => Promise<unknown> }[] = [];
const context: Record<string, unknown> = {};
const step = (name: string, run: () => Promise<unknown>) => steps.push({ name, run });
const read = <T>(key: string) => z.custom<T>((value) => value !== undefined).parse(context[key]);

step('Claude is the real API', checkClaudeIsReal);
step('MedGemma local interprets a public chest X-ray', checkMedgemma);

if (!isLocal) {
  step('Tunnel publishes app and api', checkTunnel);
  step('Cloudflare IP rule is active', checkIpRule);
}

step('Appointment for the demo patient in 30 minutes', async () => {
  context.startsAt = await scheduleAppointment();
  context.patient = await signedIn(DEMO_PATIENT.email, ClientPlatform.Ios);
  const preConsultation = await findPreConsultation(read<ApiClient>('patient'), read('startsAt'));
  context.preConsultationId = preConsultation.id;
  context.appointmentId = preConsultation.appointmentId;
  return preConsultation.id;
});

step('Patient accepts the consent', () =>
  read<ApiClient>('patient').services.preConsultations.acceptAiConsent(read('preConsultationId'), {
    clientRequestId: newId(),
    textVersion: CONSENT_TEXT_VERSION
  })
);

step('Conversation with "Otro" and Claude follow-ups', async () => {
  const { conversation, followUps } = await converse(
    read('patient'),
    read<string>('preConsultationId')
  );
  return `${conversation.progress.answered} answers; follow-up: ${followUps[0]}`;
});

step('Patient attaches the chest X-ray', async () => {
  const study = await uploadXray(read('patient'), read('preConsultationId'));
  context.studyId = study.id;
  return study.id;
});

step('Claude writes the summary and the patient confirms it', () =>
  confirmSummary(read('patient'), read('preConsultationId'))
);

step('Doctor seals the diagnosis', async () => {
  context.doctor = await signedIn(DEMO_DOCTOR.email, ClientPlatform.Web);
  return sealDiagnosis(read('doctor'), read('appointmentId'), read('studyId'));
});

step('MedGemma interpretation and Claude comparison are ready', async () => {
  const study = await waitForAnalysis(read('doctor'), read('appointmentId'), read('studyId'));
  return `${study.interpretation.modelVersion}; ${study.comparison?.content?.matches.length ?? 0} matches`;
});

step('Doctor records the concordance', async () => {
  const evaluation = await read<ApiClient>('doctor').services.aiAnalysis.evaluateConcordance(
    read('appointmentId'),
    read('studyId'),
    { rating: ConcordanceRating.Partial, comment: null }
  );
  return evaluation.rating;
});

const asPromise = async (run: () => Promise<unknown>) => run();

const runSteps = async () => {
  for (const [index, { name, run }] of steps.entries()) {
    const [detail, error] = await tryCatch(asPromise(run));
    const label = `${index + 1}/${steps.length} ${name}`;

    if (error) {
      console.log(`FAIL ${label}: ${error.message}`);
      return false;
    }

    console.log(`OK   ${label}${typeof detail === 'string' ? `: ${detail}` : ''}`);
  }

  return true;
};

process.exit((await runSteps()) ? 0 : 1);

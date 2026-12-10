import { Queue, Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';
import { tryCatch } from '@clinai/utils';
import { env } from '@backend/infra/env.ts';

export enum QueueName {
  AppointmentEvents = 'appointment-events',
  ClinicalSummary = 'clinical-summary',
  StudyImageAnalysis = 'study-image-analysis',
  DoctorAiComparison = 'doctor-ai-comparison'
}

export interface QueuePayloads {
  [QueueName.AppointmentEvents]: { eventId: string };
  [QueueName.ClinicalSummary]: { preConsultationId: string };
  [QueueName.StudyImageAnalysis]: { attachedStudyId: string };
  [QueueName.DoctorAiComparison]: { comparisonId: string };
}

const JOB_ATTEMPTS = 6;
const BACKOFF_BASE_DELAY_MS = 2_000;
const KEPT_COMPLETED_JOBS = 1_000;
const KEPT_FAILED_JOBS = 5_000;
const PRODUCER_CONNECT_TIMEOUT_MS = 5_000;
const PRODUCER_RETRIES_PER_REQUEST = 1;
const WORKER_CONCURRENCY = 4;

const defaultJobOptions = {
  attempts: JOB_ATTEMPTS,
  backoff: { type: 'exponential', delay: BACKOFF_BASE_DELAY_MS },
  removeOnComplete: KEPT_COMPLETED_JOBS,
  removeOnFail: KEPT_FAILED_JOBS
};

const queues = new Map<QueueName, Queue>();

const queueFor = (name: QueueName) => {
  const existing = queues.get(name);

  if (existing) return existing;

  const queue = new Queue(name, {
    connection: new Redis(env.REDIS_URL, {
      connectTimeout: PRODUCER_CONNECT_TIMEOUT_MS,
      maxRetriesPerRequest: PRODUCER_RETRIES_PER_REQUEST
    }),
    defaultJobOptions
  });
  queues.set(name, queue);

  return queue;
};

export const enqueue = async <TName extends QueueName>(
  name: TName,
  payload: QueuePayloads[TName],
  jobId: string
) => {
  const [, error] = await tryCatch(queueFor(name).add(name, payload, { jobId }));

  if (error) {
    throw new BaseError(
      HttpStatus.ServiceUnavailable,
      AppErrorCode.SERVICE_UNAVAILABLE,
      undefined,
      {
        cause: error
      }
    );
  }
};

export const isJobQueued = async (name: QueueName, jobId: string) =>
  (await queueFor(name).getJob(jobId)) !== undefined;

export const resetQueues = async () => {
  const connection = new Redis(env.REDIS_URL, {
    connectTimeout: PRODUCER_CONNECT_TIMEOUT_MS,
    maxRetriesPerRequest: PRODUCER_RETRIES_PER_REQUEST
  });
  const resetting = Object.values(QueueName).map((name) => new Queue(name, { connection }));

  await Promise.all(resetting.map((queue) => queue.obliterate({ force: true })));
  await Promise.all(resetting.map((queue) => queue.close()));
  await connection.quit();
};

export const startWorker = (name: QueueName, handle: (payload: unknown) => Promise<void>) => {
  const worker = new Worker(name, (job) => handle(job.data), {
    connection: new Redis(env.REDIS_URL, { maxRetriesPerRequest: null }),
    concurrency: WORKER_CONCURRENCY
  });

  worker.on('failed', (job, error) => {
    console.error(`Job ${name}/${job?.id ?? 'unknown'} failed`, error);
  });

  return worker;
};

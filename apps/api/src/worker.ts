import { once } from 'node:events';
import { QueueName, startWorker } from '@backend/infra/queue.ts';
import { appointmentEventsJob } from '@backend/jobs/appointmentEvents.job.ts';
import { clinicalSummaryJob } from '@backend/jobs/clinicalSummary.job.ts';
import { doctorAiComparisonJob } from '@backend/jobs/doctorAiComparison.job.ts';
import { studyImageAnalysisJob } from '@backend/jobs/studyImageAnalysis.job.ts';

const workers = [
  startWorker(QueueName.AppointmentEvents, appointmentEventsJob),
  startWorker(QueueName.ClinicalSummary, clinicalSummaryJob),
  startWorker(QueueName.StudyImageAnalysis, studyImageAnalysisJob),
  startWorker(QueueName.DoctorAiComparison, doctorAiComparisonJob)
];

console.log(`Worker listening on queues: ${workers.map((worker) => worker.name).join(', ')}`);

await Promise.race([once(process, 'SIGTERM'), once(process, 'SIGINT')]);
await Promise.all(workers.map((worker) => worker.close()));
process.exit(0);

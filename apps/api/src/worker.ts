import { once } from 'node:events';
import { QueueName, startWorker } from '@backend/infra/queue.ts';
import { appointmentEventsJob } from '@backend/jobs/appointmentEvents.job.ts';

const workers = [startWorker(QueueName.AppointmentEvents, appointmentEventsJob)];

console.log(`Worker listening on queues: ${Object.values(QueueName).join(', ')}`);

await Promise.race([once(process, 'SIGTERM'), once(process, 'SIGINT')]);
await Promise.all(workers.map((worker) => worker.close()));
process.exit(0);

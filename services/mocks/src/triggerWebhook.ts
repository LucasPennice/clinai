import { z } from 'zod';
import { env } from './env.ts';

const argsSchema = z.tuple([
  z.enum(['appointment.created', 'appointment.rescheduled', 'appointment.cancelled']),
  z.string().min(1)
]);

const parsed = argsSchema.safeParse(process.argv.slice(2));

if (!parsed.success) {
  console.error(
    'Usage: npm run mocks:webhook -- <appointment.created|appointment.rescheduled|appointment.cancelled> <appointmentId>'
  );
  process.exit(1);
}

const [type, appointmentId] = parsed.data;

const response = await fetch(
  `http://${env.MOCKS_HOST}:${env.MOCKS_PORT}/__control/appointments/webhooks`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, appointmentId })
  }
);

console.log(JSON.stringify(await response.json(), null, 2));
process.exit(response.ok ? 0 : 1);

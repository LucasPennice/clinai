import { createHmac } from 'node:crypto';

export const WEBHOOK_SIGNATURE_HEADER = 'x-webhook-signature';
export const WEBHOOK_EVENT_ID_HEADER = 'x-webhook-event-id';

export const signWebhook = (props: { secret: string; timestamp: number; rawBody: string }) => {
  const digest = createHmac('sha256', props.secret)
    .update(`${props.timestamp}.${props.rawBody}`)
    .digest('hex');

  return `t=${props.timestamp},v1=${digest}`;
};

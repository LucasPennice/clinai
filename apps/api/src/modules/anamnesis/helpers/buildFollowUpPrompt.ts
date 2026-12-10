import type { StoredMessage, TreeNode } from '../types.ts';
import { describeTranscript } from './describeTranscript.ts';

export const buildFollowUpPrompt = (props: {
  messages: StoredMessage[];
  node: TreeNode;
  trigger: StoredMessage;
}) => {
  const { messages, node, trigger } = props;
  const before = messages.filter((message) => message.order < trigger.order);

  return [
    'Conversación hasta ahora:',
    describeTranscript(before),
    '',
    `Pregunta del cuestionario: ${node.text}`,
    `Respuesta libre del paciente: ${trigger.text}`,
    '',
    'Hacé la repregunta.'
  ].join('\n');
};

import type { HceHistory } from '@backend/infra/hce.ts';
import { describeHceHistory } from './describeHceHistory.ts';

export const buildSummaryPrompt = (props: { transcript: string; history: HceHistory | null }) =>
  [
    'Conversación de la pre-consulta:',
    props.transcript,
    '',
    'Antecedentes de la HCE:',
    describeHceHistory(props.history),
    '',
    'Armá las dos versiones del resumen.'
  ].join('\n');

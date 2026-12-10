import { buildAppointments, type ExternalAppointment } from './appointments/fixtures.ts';
import type { AnthropicScenario } from './anthropic/scenarios.ts';
import { env } from './env.ts';

export interface ReceivedWebhook {
  receivedAt: string;
  headers: Record<string, string>;
  rawBody: string;
}

export interface MockState {
  hceDown: boolean;
  appointments: ExternalAppointment[];
  anthropicScenario: AnthropicScenario | null;
  receivedWebhooks: ReceivedWebhook[];
}

const initialState = (): MockState => ({
  hceDown: env.MOCK_HCE_DOWN,
  appointments: buildAppointments(new Date()),
  anthropicScenario: null,
  receivedWebhooks: []
});

export const state: MockState = initialState();

export const resetState = () => Object.assign(state, initialState());

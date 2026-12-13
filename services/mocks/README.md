# @clinai/mocks

One HTTP server that stands in for the three external systems, so the clients in `apps/api/src/infra` are always the real ones pointed at a different base URL.

```bash
npm run mocks:start                                          # http://127.0.0.1:4010
npm run mocks:webhook -- appointment.created turno-1006      # emit a signed webhook by hand
npm run test:api:local                                       # mocks + Anthropic SDK check + Postman
```

Configuration comes from `.env` (see `.env.example`). Every value has a local default, none of them is a real credential.

## HCE

`GET /hce/v1/patients/:hceId/history` with `Authorization: Bearer $MOCK_HCE_API_KEY`.

| Patient | Answer |
|---|---|
| `hce-0001` … `hce-0004`, `hce-0006`, `hce-0007` | 200 with conditions, medications, allergies, surgeries, encounters |
| `hce-0005` | 200 with every list empty (patient without history) |
| anything else | 404 `patient_not_found` |
| any, with `MOCK_HCE_DOWN=true` or after `PUT /__control/hce {"down": true}` | 503 `service_unavailable` with `Retry-After` |

## Appointments system

`GET /appointments/v1/appointments?doctorId=&date=YYYY-MM-DD` and `GET /appointments/v1/appointments/:externalId` with `Authorization: Bearer $MOCK_APPOINTMENTS_API_KEY`.

Fixtures are built relative to the moment the server starts (or `POST /__control/reset`): doctor `prof-01` has `turno-1001` … `turno-1005` later today (one hour apart, closer together late in the clinic's day, see `scheduledStartsAt` in `@clinai/utils`) and the demo appointment `turno-1006` in 20 hours; doctor `prof-02` has `turno-2001`. Names are fictitious.

`POST /__control/appointments/webhooks` changes the appointment and delivers an event to `APPOINTMENTS_WEBHOOK_URL` (or `targetUrl` in the body):

| `type` | Body |
|---|---|
| `appointment.created` | `appointmentId` of a fixture, or `patientHceId` + `doctorExternalId` + `startsAt` for a new one |
| `appointment.rescheduled` | `appointmentId`, optional `startsAt` (defaults to one day later) |
| `appointment.cancelled` | `appointmentId` |
| `appointment.attention_started` | `appointmentId`, optional `at` (defaults to now): status `in_attention` with `attentionStartedAt` |
| `appointment.attended` | `appointmentId`, optional `at` (defaults to now): status `attended` with `attentionEndedAt` |

Each delivery is a `POST` whose body is `{ id, type, occurredAt, data: { appointment } }`, with:

- `x-webhook-event-id`: the event `id` (`evt_<uuid>`), unique per emission.
- `x-webhook-signature`: `t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<raw body>" with APPOINTMENTS_WEBHOOK_SECRET>`.

The appointment carries `status` (`scheduled`, `in_attention`, `attended`, `cancelled`), `attentionStartedAt` and `attentionEndedAt` (`null` until they happen). `appointment.updatedAt` grows with every event, so a receiver can drop events older than what it stored. `POST /__sink/webhooks` and `GET /__sink/webhooks` record and list deliveries, for tests that don't run the API.

## Anthropic-compatible endpoint

Point the SDK at `http://127.0.0.1:4010/anthropic` with any non-empty API key. `POST /anthropic/v1/messages` answers in the Messages API shape, `usage` included, with or without `stream: true`.

| Scenario | Answer |
|---|---|
| `follow_up_question` | Text follow-up question. Default when the request has no `output_config.format` |
| `structured_follow_up` | JSON follow-up (`question`, four `options`, `isPossibleAlarm: false`). Default when the output schema has `isPossibleAlarm` |
| `follow_up_alarm` | JSON follow-up with `isPossibleAlarm: true` |
| `invalid_follow_up` | JSON follow-up with an empty question, six options and no `isPossibleAlarm` |
| `timeout` | Waits 9 s before answering, longer than the API's 8 s per attempt |
| `clinical_summary` | JSON summary with `doctorVersion` and `plainLanguageVersion`, no HCE discrepancies. Default for any other output schema |
| `allergy_discrepancy_summary` | Same summary, with an allergy discrepancy between the patient and the HCE in `doctorVersion` |
| `invalid_clinical_summary` | Same JSON with an empty `doctorVersion.reasonForVisit` |
| `overloaded` | 529 `overloaded_error` |
| `rate_limited` | 429 `rate_limit_error` with `retry-after` |

Pick a scenario per request with the `x-mock-scenario` header, or for every request with `PUT /__control/anthropic {"scenario": "..."}` (`null` goes back to the defaults).

Like a model would, the summary answers address the patient the way the request names them: if the messages carry a pseudonym such as `[PACIENTE]`, `plainLanguageVersion.reason_for_visit` starts with it, so the API can check its reidentification.

When the request carries patient corrections as `- <section>: <text>` lines (a summary regeneration), the summary answers put each text in that `plainLanguageVersion` section, so the new version shows them.

`GET /__control/anthropic/requests` lists every request body the endpoint accepted since the last reset, to check what left ClinAI.

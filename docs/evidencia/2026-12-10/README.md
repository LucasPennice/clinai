# Corrida final de pruebas · 2026-12-10

Commit `09b9e625abca46e75fe93f434a6d72586d623a6b9f8eb8722e04a0a43b80940e`. Resultado: **todo en verde**.

Una sola corrida de `npm run evidence`: la colección completa de Postman contra la API, el worker, los mocks y el servicio MedGemma levantados localmente, y después todos los flujos de Maestro sobre la build web en Chromium. Todos los datos son ficticios (seed y mocks).

## Postman

| Fase | Requests | Assertions |
|---|---|---|
| Colección principal (todas las carpetas por issue) | 520 / 0 fallidas | 1127 / 0 fallidas |
| #8 Salida a la IA (después del chequeo de egreso) | 2 / 0 fallidas | 20 / 0 fallidas |
| #62 Indicadores (sobre el historial ficticio) | 25 / 0 fallidas | 73 / 0 fallidas |
| #65 MedGemma local apagado | 4 / 0 fallidas | 10 / 0 fallidas |

Detalle de cada request y sus tests: `postman-<fase>.log`.

## Maestro (web)

23 de 23 flujos en verde. Reporte JUnit: `maestro-junit.xml`.

| Flujo | Resultado |
|---|---|
| patient_confirms_summary_and_home_shows_completed | OK |
| patient_corrects_two_sections_and_confirms | OK |
| summary_not_generated_shows_message_without_actions | OK |
| doctor_reads_indicators_and_concordance_cases | OK |
| admin_filters_by_doctor_without_patient_names | OK |
| doctor_reads_record_conversation_and_study | OK |
| patient_walks_tree_with_chest_pain_and_finishes | OK |
| patient_leaves_midway_and_resumes | OK |
| ai_follow_up_fails_and_patient_retries | OK |
| demo_patient_rejects_consent | OK |
| patient_accepts_consent_and_starts | OK |
| in_progress_patient_continues_and_sees_studies | OK |
| rejected_patient_has_no_action | OK |
| doctor_filters_urgent_and_opens_appointment | OK |
| patient_removes_seeded_study_and_returns_home | OK |
| missing_fields_show_error | OK |
| invalid_credentials_show_error | OK |
| account_blocked_after_five_failed_attempts | OK |
| admin_signs_in | OK |
| patient_signs_in | OK |
| patient_url_without_session_opens_login | OK |
| doctor_signs_in | OK |
| doctor_registers_and_seals_diagnosis | OK |

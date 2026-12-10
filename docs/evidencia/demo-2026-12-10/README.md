# Capturas de la demo · 2026-12-10

Tomadas sobre el stack de la demo (`npm run demo:up -- --local`) en Chromium, con Claude real (Sonnet 5.5) y MedGemma 4B corriendo localmente con llama.cpp. Los pacientes, médicos y estudios son ficticios (seed). La radiografía es una imagen pública CC0 de Wikimedia Commons.

| Captura | Qué muestra |
|---|---|
| ![](01-paciente-inicio.png) | El paciente demo ve su turno de mañana con la pre-consulta habilitada. |
| ![](02-paciente-consentimiento.png) | Consentimiento informado antes de empezar. |
| ![](03-paciente-repregunta-ia.png) | Repregunta generada por Claude a partir de un motivo escrito libremente. |
| ![](04-medico-agenda.png) | Agenda del día del médico. |
| ![](05-medico-ficha.png) | Ficha del turno: resumen clínico generado por IA y confirmado por el paciente, diferencias con la historia clínica y antecedentes de la HCE. |
| ![](06-medico-diagnostico-sellado.png) | Diagnóstico presuntivo sellado con hallazgos del estudio. |
| ![](07-medico-analisis-ia.png) | Interpretación de MedGemma, comparación de Claude con el diagnóstico del médico y calificación de concordancia. |
| ![](08-admin-indicadores.png) | Indicadores del administrador sobre el historial de ejemplo. |

Después de las capturas se corrió `npm run demo:reset`.

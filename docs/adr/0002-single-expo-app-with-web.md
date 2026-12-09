# Una sola app Expo para paciente y médico, con RN Web

Paciente y médico usan la misma app Expo: el paciente en iOS y web, el médico en web de escritorio (M1–M5). Lo elegimos porque el doc Etapa 3 define una sola base para iOS, Android y web, porque el DoD exige Maestro sobre la versión web y porque así hay un solo kit de UI y un solo lint.

## Considered Options

- App web Vite aparte para el médico, copiando `apps/web/admin-dashboard` de Skillin': hay precedente, pero duplica la UI y contradice el doc.

## Consequences

- Skillin' no tiene precedente de RN Web en su app mobile: compatibilidad web de librerías, layout de escritorio y Maestro sobre Chromium se resuelven en este repo.

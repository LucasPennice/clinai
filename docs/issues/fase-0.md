# Borrador de issues — Fase 0 (Preparación)

Labels: la épica lleva `epic` + `prototipo`; cada historia, `story` + `prototipo` y es sub-issue de la épica. Asignado: LucasPennice.

---

## [Épica] Preparación del prototipo

Base técnica que destraba las épicas de casos de uso: monorepo, contrato compartido, base de datos, mocks de sistemas externos, auth, colas, salida a IA, servicio MedGemma y app base. Decisiones en `docs/HANDOFF.md` (sección 3) y `docs/adr/0001`–`0003`; vocabulario en `docs/GLOSSARY.md`.

Orden: #1 → (#2, #4, #8) → #3 → (#5, #6, #7, #9).

---

## #1 Monorepo y tooling

**Objetivo.** Repo con la estructura y el lint de Skillin' adaptados a un backend Node, listo para que el agente no pueda romper las fronteras.

**Qué hacer (impactos)**
- npm workspaces: `apps/mobile/_shared`, `apps/mobile/clinai`, `apps/_shared`, `apps/api`, `packages/*`; `services/mocks` y `services/medgemma` fuera del lint de cliente. `.npmrc save-exact`, Prettier como Skillin'.
- Portar presets de lint de cliente (boundaries, arquitectura, `no-comments`, reglas custom) y el lint de backend (boundaries por capa, SDK solo en `infra`, sin `Date.now`, sin `throw new Error`, sin try/catch fuera de `tryCatch`, máx. 80 líneas, sin promesas sueltas), reescrito para Node/Express.
- Guards de CI: `exact-versions`, `client-structure`. Script `all:lint`. Husky pre-commit con `all:lint`.
- `docker-compose` con Postgres y Redis.
- GitHub Actions: lint + typecheck (bloqueante); Postman (bloqueante, se activa cuando exista la suite); Maestro web (no bloqueante, se activa cuando exista el primer flujo).
- Reescribir `paths:` de `.claude/rules/` y los skills `backend-architecture`, `run-mobile`, `maestro-e2e`, `plan-feature`, `pr`, `api`, `hooks` para las rutas, el runtime y los issues de ClinAI.

**Fuera de alcance.** Código de dominio o endpoints. Gates de migración/breaking-change de Skillin'.

**Criterios de aceptación**
- `npm run all:lint` y typecheck pasan en verde sobre el esqueleto vacío.
- Un import que cruza una frontera prohibida (feature → feature, controller → repository) falla el lint.
- Una dependencia con `^` o `~` falla `exact-versions`.
- `docker compose up` levanta Postgres y Redis.
- Ninguna rule ni skill menciona `supabase/functions`, `apps/mobile/skillin` ni `SKL-`.

---

## #2 Paquetes compartidos

**Objetivo.** El contrato común entre app y API, para que ambas avancen en paralelo.

**Qué hacer (impactos)**
- `@clinai/domain`: entidades del prototipo con sus estados (turno, pre-consulta, mensaje, estudio, interpretación, diagnóstico, concordancia, usuario, rol), `AppErrorCode`. Nombres según el glosario. No importa nada.
- `@clinai/config`: segmentos de ruta y endpoints base, `HttpStatus`, constantes (ventana de 24 h, 5 intentos).
- `@clinai/utils`: `tryCatch`, `tryCatchSync`, `parseZodError`, `replaceTranslation`.
- `@clinai/i18n`: estructura de Skillin' con es-AR único.
- `@clinai/api`: cliente HTTP base, `BaseError`, `PaginatedResponse`, manejo de access token y refresh (cookie en web, header en iOS).

**Fuera de alcance.** Schemas de endpoints de cada CU (primera historia de cada épica).

**Criterios de aceptación**
- Los paquetes compilan y los consumen `apps/api` y `apps/mobile/clinai` como fuente.
- `domain` y `config` no importan nada; el lint lo verifica.

---

## #3 Base de datos, cifrado y seed

**Objetivo.** Esquema del prototipo con datos sensibles cifrados y personas listas para Postman y Maestro.

**Qué hacer (impactos)**
- Esquema Drizzle del subconjunto del DER que usa el prototipo; migraciones con drizzle-kit.
- Cifrado AES-256-GCM en los repositories para nivel 1 y 2; blind index HMAC para DNI y email (ADR 0003).
- Seed: 1 admin; 2 médicos de clínica médica; 5 pacientes con turno con el médico 1 (completa con Rx interpretada, incompleta, urgente, sin iniciar, consentimiento rechazado); 1 paciente de demo con turno mañana; árbol fijo de clínica médica; catálogo CIE-10 mínimo. Nombres obviamente ficticios.

**Fuera de alcance.** Tablas de CU fuera del prototipo (post-consulta, grabación, notas, notificaciones).

**Criterios de aceptación**
- Migrar + seed desde cero en un comando.
- En `psql`, DNI, nombre, contacto y contenido clínico se ven cifrados.
- Buscar un paciente por DNI funciona vía blind index.

---

## #4 Servidor de mocks

**Objetivo.** HCE, sistema de turnos y Claude simulados por HTTP, para que los clientes de `infra` sean siempre los reales.

**Qué hacer (impactos)**
- `services/mocks`: API REST supuesta de la HCE (antecedentes por paciente, paciente sin historia, modo caída por env).
- Sistema de turnos: listado y emisión de webhooks firmados con HMAC (creado, reprogramado, cancelado), disparables desde el seed y a mano para la demo.
- Endpoint compatible con la API de Anthropic con respuestas fijas por escenario, incluido `usage`.
- Lo levanta el runner local de Postman y la CI.

**Criterios de aceptación**
- Con la URL base del mock, el SDK de Anthropic responde sin credenciales reales.
- Un webhook emitido llega firmado y con id de evento único.
- El modo "HCE caída" devuelve error de servicio.

---

## #5 Auth y autorización

**Objetivo.** Sesión segura y permisos aplicados en el backend.

**Qué hacer (impactos)**
- Login con argon2id; access JWT de 15 min; refresh opaco rotativo en la base; cookie `httpOnly` `SameSite=Strict` en web, cuerpo en iOS.
- Bloqueo temporal tras 5 intentos fallidos, se levanta solo; intentos y bloqueos auditados.
- Middleware de auth e identidad → `Actor`; permisos por rol y por relación (el médico solo ve pacientes de sus turnos; el paciente solo lo suyo).
- Auditoría de lecturas y escrituras clínicas (usuario, acción, entidad, fecha, IP/dispositivo).
- Carpeta Postman `0. Setup` que loguea las personas del seed.

**Fuera de alcance.** Recuperación de contraseña. Pantalla de login (CU-01).

**Criterios de aceptación (Postman)**
- Credenciales válidas → tokens; inválidas → código de error específico.
- Sexto intento tras 5 fallidos → bloqueado aunque la contraseña sea correcta.
- Refresh usado dos veces → el segundo se rechaza.
- El médico 2 pidiendo un paciente del médico 1 → 403 con código específico.

---

## #6 Colas y worker

**Objetivo.** Trabajo asíncrono y la integración con el sistema de turnos.

**Qué hacer (impactos)**
- Segundo punto de entrada `worker` en `apps/api`; BullMQ sobre Redis; job handlers como capa de entrada (parsean con Zod y llaman a un workflow).
- Endpoint de webhook de turnos: verifica firma HMAC, descarta eventos repetidos por id, encola.
- Job: upsert del turno por id externo, ignora eventos más viejos que el último aplicado, crea la pre-consulta sin iniciar; cancelación la refleja.
- Reintentos con backoff como política común de jobs.

**Fuera de alcance.** Cron, invitaciones y recordatorios (CU-15).

**Criterios de aceptación (Postman + mock)**
- Webhook con firma inválida → rechazado.
- Mismo evento dos veces → un solo turno.
- Reprogramación que llega después de una cancelación → el turno sigue cancelado.
- Turno nuevo → pre-consulta sin iniciar, habilitada solo dentro de las 24 h.

---

## #7 Salida a IA

**Objetivo.** Único camino de datos hacia Claude, sin identificadores del paciente (R08).

**Qué hacer (impactos)**
- Módulo de seudonimización: identificadores conocidos de la ficha → seudónimos; regex para DNI, teléfono, email y fechas (fechas → relativas o edad); mapa de reidentificación que nunca sale de ClinAI.
- Reidentificación de la respuesta.
- Cliente de Claude en `infra` (Sonnet 5.5, id verificado con el skill `claude-api`), con deadline, salida estructurada validada con Zod, fallas → 503; registro de consumo con el `usage` de la respuesta.
- El lint impide llamar al cliente de Claude sin pasar por el módulo de seudonimización.

**Fuera de alcance.** NER. Prompts de cada CU (van en sus épicas).

**Criterios de aceptación**
- Un payload armado con la ficha de un paciente del seed no contiene su nombre, DNI, teléfono, email ni fechas exactas.
- El mock registra lo recibido y Postman verifica que no hay identificadores.
- La respuesta reidentificada vuelve a mencionar al paciente correcto.

---

## #8 Servicio MedGemma

**Objetivo.** Servicio de interpretación de imágenes con interfaz real y modo mock.

**Qué hacer (impactos)**
- `services/medgemma`: Python 3.13, FastAPI, uv con lockfile.
- Endpoint de interpretación de Rx de tórax; mock por defecto con interpretaciones fijas; adaptador a endpoint de Hugging Face por env.
- Autenticación con token compartido en header.
- Cliente en `infra` de la API con deadline.

**Fuera de alcance.** mTLS, GPU propia, otros tipos de estudio.

**Criterios de aceptación**
- Sin token → 401. Con token, en mock → interpretación fija.
- Tipo no soportado → respuesta "no soportado".

---

## #9 App base

**Objetivo.** App Expo corriendo en iOS y web con sesión y navegación por rol.

**Qué hacer (impactos)**
- `apps/mobile/clinai` con Expo y RN Web; `apps/mobile/_shared` con kit de UI mínimo y tema; estructura `pages/features/components/data` de Skillin'.
- React Navigation 8 con `linking` para URLs en web; stack de paciente y stack de médico.
- Sesión en el cliente: refresh en cookie (web) o SecureStore (iOS), access en memoria.
- `argent init -y`; build web servida para Maestro y Argent.

**Fuera de alcance.** Pantallas de CU (P1–P5, M1–M5).

**Criterios de aceptación (Argent)**
- La app abre en iOS simulator y en Chromium.
- Con un token de paciente del seed se ve el stack de paciente; con uno de médico, el de médico; navegar a una URL del otro rol no la muestra.

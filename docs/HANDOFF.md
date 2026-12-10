# Handoff — ClinAI, arranque del prototipo (Etapa 1)

Fecha del handoff: 2026-12-09. Escrito al cerrar una sesión de planificación que corrió desde `~/Desktop/proyectos/SkillinMVP`. La próxima sesión corre desde **este repo** (`~/Desktop/proyectos/clinai`).

Archivos de referencia en este repo:
- `docs/reference/etapa-3.pdf` — el TP "Etapa 3" completo (62 páginas). Es la fuente de requisitos.
- `docs/reference/skillin-architecture.md` — relevamiento de la arquitectura de Skillin' (rama `dev`) que ClinAI copia: monorepo, lint, cliente, backend, Postman, Maestro.
- `.claude/skills/` — las 20 skills de Skillin' (versión `origin/dev`) + `grilling`.

---

## 1. Cómo seguir apenas abrís el chat

1. Leé este archivo entero, después `docs/reference/skillin-architecture.md`. El PDF leelo por secciones cuando haga falta (la sección 10 tiene el resumen de lo que importa).
2. Chequeá Argent una sola vez (regla `~/.claude/rules/argent.md`): ¿hay tools `mcp__argent__*`? Si no, `command -v argent` (el CLI **sí** está en `/opt/homebrew/bin/argent`). La decisión ya tomada es correr `argent init -y` en este repo y reiniciar la sesión para tener las tools. Hacelo antes de la primera pieza de UI, no hace falta para el grill.
3. P1 resuelto: rules copiadas, sin hook de e2e (ver sección 7).
4. El usuario escribe `/grill-with-docs` (el modelo **no puede** invocarlo: tiene `disable-model-invocation: true`). Ese skill delega en `grilling` + `domain-modeling`. El grill se hace **fase por fase, en profundidad**, hasta que no quede incertidumbre para escribir tickets e implementarlos. Arrancar por la **Fase 0** con las decisiones abiertas de la sección 6.
5. Con cada fase cerrada: escribir glosario y ADRs (ver P4 sobre dónde), actualizar el plan (sección 4) y recién ahí crear los issues en GitHub.
6. Recién después: implementar. Cada issue se autocorrige con Postman (backend) y Argent (cliente) antes del PR (sección 5).

---

## 2. Qué es y qué pidió el usuario

- **ClinAI**: plataforma de soporte clínico para el Instituto Médico Kineox (Rosario). Pre-screening conversacional 24 h antes del turno, resumen clínico para el médico integrado con la HCE, carga de estudios y análisis de imágenes con MedGemma 4B que se **desbloquea recién después de que el médico sella su diagnóstico** (anti-sesgo de anclaje), comparación médico-modelo, resumen post-consulta, dashboard de indicadores.
- Es el TP de Proyecto Final de UTN FRR (comisión 503, docente Ing. Mariano Lancioni). En la carátula figura solo Lucas Pennice (legajo 50977); la sección 8 del doc habla de un equipo de 3 (PO Franco Sanchez, Scrum Master rotativo Santiago Liveratore / Lucas Pennice, tutor Marcelo Roca).
- Pedido literal del usuario: "propone un plan partido en issues (que pueden desarrollarse secuencialmente o idealmente en paralelo); te auto corrijas la implementación con Argent (cliente de React Native) y Postman (Backend); propone una etapa 1 que sea el prototipo".
- Después pidió: hacer un `/grill-with-docs` de cada fase en profundidad hasta dejar definidos todos los conceptos, para crear los tickets e implementar "disminuyendo al mínimo la incertidumbre".
- Y fue explícito en algo crucial: **antes de arrancar, tener presente la arquitectura del monorepo + front + back de Skillin' para traer la estructura de carpetas y las reglas de lint, "para que el agente no se mande cagadas implementando"**. Ante dudas, mirar la rama `dev` de SkillinMVP (`git show origin/dev:<path>` sin hacer checkout).

---

## 3. Decisiones ya tomadas (no re-litigar)

| Tema | Decisión | Notas |
|---|---|---|
| MedGemma en Etapa 1 | Servicio Python con interfaz real; **modo mock por defecto** (respuestas fijas); adaptador real (HF Inference / GPU) activable por env var | Coincide con el doc: suite principal con respuestas fijas, suite de humo contra servicios reales antes de cada review |
| Issues | En **GitHub** (`LucasPennice/clinai`), **en español**, una épica por caso de uso `CU-XX` en el título, sub-issues por historia. Labels `epic`, `story`, `prototipo` | Sigue el "Traslado a GitHub" del Anexo A del doc |
| Argent | Correr `argent init -y` en este repo y reiniciar sesión | El CLI está instalado; las tools MCP no estaban cargadas |
| Storage de estudios | **Cloudflare R2**, no MinIO. Bucket con **jurisdicción UE** (Ley 25.326 art. 12: Argentina considera a la UE con protección adecuada, Disposición 60/2016). Un bucket dev y otro piloto | El usuario corrigió MinIO → "¿no íbamos a usar R2?". Skillin' ya tiene `infra/r2.ts` (S3 client, 5 s connect, 15 s idle, 1 intento). Además de cifrado en reposo de R2, la API cifra el archivo antes de subirlo (doc sección 7). Implica que Maestro/Postman de CU-03 necesitan red + credenciales del bucket dev, también en CI |
| Fases vs épicas | Las **fases son orden/dependencias, no épicas**. Las tres fases juntas = Etapa 1 = prototipo del 18/12 | Fase 0 = épica **Preparación** (fila homónima del Gantt del prototipo) ≈ S1. Fase 1 = una épica por CU ≈ S2–S3. Fase 2 = épica **Cierre** = S4 |
| Skills | Copiadas las 20 skills de Skillin' desde `origin/dev` (no desde la rama local, que difería en 6 archivos) + `grilling` restaurada desde `~/.claude/skills-removed/grilling` | No hay commit todavía |
| Backend | **Node + Express de larga vida, sin Supabase** (ADR 0001). Dos puntos de entrada en `apps/api`: `server` y `worker` | Capas y lint de Skillin', no su runtime |
| Async | **BullMQ + Redis**. El job handler del worker cumple el rol del controller (parsea con Zod, llama a un workflow) | Sin cron en el prototipo |
| App | **Una sola app Expo** `apps/mobile/clinai` con RN Web, para paciente y médico (ADR 0002). React Navigation 8 con `linking` y un stack por rol | |
| Auth | Propia: argon2id, access JWT 15 min, refresh opaco rotativo en la base, bloqueo temporal tras 5 intentos que se levanta solo. Web: refresh en cookie `httpOnly` `SameSite=Strict` y access en memoria; iOS: SecureStore | Recuperación de contraseña fuera del prototipo |
| Cifrado | En la app, AES-256-GCM en los repositories, blind index HMAC para DNI/email; estudios cifrados con clave maestra de archivos aparte, visor a través de la API (ADR 0003) | |
| Anonimización | Seudónimos de los identificadores conocidos + regex (DNI, teléfono, email, fechas → relativas). **Sin NER** | Nombres de terceros: riesgo residual de R08 |
| Mocks | Servidor HTTP aparte `services/mocks`: HCE (con modo caída), turnos (webhooks firmados HMAC), endpoint compatible con Anthropic. Los clientes de `infra/` son siempre los reales | MedGemma mockea dentro de su servicio |
| Turnos | Webhook del sistema de turnos → API verifica firma, deduplica por id de evento, encola → worker hace upsert por id externo (ignora eventos más viejos) y crea la pre-consulta. **Habilitación (< 24 h) calculada al leer**, sin cron ni job | Invitaciones del CU-15 = job con demora, fuera del prototipo |
| MedGemma | `services/medgemma`: Python 3.13, FastAPI, uv con lockfile, mock por defecto, adaptador HF por env, token compartido en header | mTLS e IP allowlist para el piloto/demo |
| Claude | Sonnet 5.5; verificar id, precio y prompt caching con el skill `claude-api` antes de escribir el cliente. Consumo de tokens solo desde el `usage` que devuelve la API | |
| Maestro | Solo sobre la build web (Chromium). iOS se verifica con Argent | |
| CI | GitHub Actions bloqueante: exact-versions, client-structure, lint, typecheck, Postman contra docker-compose + mocks. Maestro web en workflow aparte, **no bloqueante**. Sin gate de e2e para PRs | |
| Dashboard | Los 8 indicadores (sin recorte; el agente trabaja 24 h) | El 3 con datos simulados del seed |
| i18n | `@clinai/i18n`, solo es-AR | |
| Equipo | Implementan Lucas y equipo con agentes, mergean ellos; code review con el equipo por afuera | |
| Glosario y ADRs | `docs/GLOSSARY.md` y `docs/adr/` | Skills ajustadas |
| Contrato por épica | `@clinai/domain` cubre todo el prototipo en Fase 0; los schemas de cada endpoint son la primera historia de cada épica de CU | |

---

## 4. Plan de la Etapa 1 (borrador, a refinar en el grill)

Alcance: flujo principal de 11 CU — 01, 02, 16, 04, 03, 17, 06, 07, 08, 09, 12 — y pantallas P1–P5 (paciente, app) y M1–M5 (médico, web). HCE y sistema de turnos **simulados**. Sin flujos alternativos salvo los que hacen al valor: bloqueo del análisis IA, síntoma de alarma → urgente, bloqueo por 5 intentos de login.

### Fase 0 — Preparación (grill cerrado)
1. **#1 Monorepo y tooling**: estructura de Skillin' adaptada a Node, lint, docker-compose (Postgres + Redis), CI, adaptación de rules/skills. Bloquea todo.
2. **#2 Paquetes compartidos**: `domain` (entidades, estados, errores de todo el prototipo), `config`, `utils`, `i18n`, cliente base de `api`.
3. **#3 Base de datos, cifrado y seed**.
4. **#4 Servidor de mocks** (HCE, turnos con webhooks, Claude).
5. **#5 Auth y autorización** (login, tokens, bloqueo, Actor, RBAC por rol y relación, auditoría).
6. **#6 Colas y worker** (BullMQ, webhook de turnos → turno + pre-consulta).
7. **#7 Salida a IA** (seudonimización, regex, reidentificación, cliente Claude).
8. **#8 Servicio MedGemma**.
9. **#9 App base** (Expo + web, navegación por rol, kit UI mínimo, sesión, `argent init`).

Orden: #1 → (#2, #4, #8 en paralelo) → #3 sobre #2 → (#5, #6, #7, #9 en paralelo con #2 y #3).

### Fase 1 — Épicas por CU (paralelas; cada una = API + pantalla + Postman + Maestro)
Carril Paciente:
- **CU-01 Iniciar sesión** (P1).
- **CU-02 Pre-screening** (P2 consentimiento, P3 chat): motor de árbol, repregunta del LLM fuera del árbol (síncrona: el paciente espera), síntoma de alarma → urgente + aviso de guardia, guardar/retomar, rechazo de consentimiento.
- **CU-16 + CU-04 Resumen clínico y confirmación** (P5): asíncrono; consulta HCE simulada, anonimiza, valida salida estructurada, reidentifica; paciente corrige y confirma.
- **CU-03 + CU-17 Adjuntar estudio y análisis** (P4): solo Rx de tórax en el prototipo; upload cifrado a R2; encola MedGemma; interpretación guardada **bloqueada**.

Carril Médico (arranca contra el seed mientras avanza el de paciente):
- **CU-06 Agenda** (M1): turnos con estado de pre-consulta (completa, incompleta, urgente, sin iniciar).
- **CU-07 Resumen pre-consulta** (M2): resumen + historial HCE + visor de estudio + transcripción de la anamnesis.
- **CU-08 Registrar diagnóstico** (M3): CIE-10, hallazgos por estudio, borrador, sellado inalterable.
- **CU-09 Análisis IA y concordancia** (M4): la **API** no devuelve la interpretación sin diagnóstico sellado (no es solo UI); calificación coincide / parcial / no coincide + comentario.
- **CU-12 Dashboard básico** (M5): indicadores 1 (completitud), 4 (concordancia) y 5 (uso del resumen) primero; el resto solo si sobra capacidad.

### Fase 2 — Cierre (S4)
Suite completa Maestro + colección Postman completa, smoke contra Claude y MedGemma reales, README de despliegue, documentación de la última entrega.

### Calendario
Entrega del prototipo: 18/12. Sin recorte de alcance: el usuario indicó que el agente trabaja 24 h; los dos carriles de la Fase 1 van en paralelo, un worktree por épica.

---

## 5. Bucle de autocorrección por issue (antes de abrir PR)

- **Backend → Postman**: cada endpoint suma requests con `pm.test` en `afterResponse` (status, `code`, forma contra el contrato y casos de permisos: otro médico, paciente ajeno, análisis bloqueado → 403/código específico). Formato como Skillin': colección YAML v3, carpeta `0. Setup` que loguea personas, una carpeta por issue, runner `run-local` que levanta DB + migraciones + seed + API + mocks y corre `postman collection run ... -i <carpeta>`. Postman CLI está en `/opt/homebrew/bin/postman`. Regla de Skillin' `backend-test-plan`: proponer el plan de tests Postman antes de implementar backend.
- **Cliente → Argent**: manejar la pantalla en iOS simulator y en Chromium (build web), recorrer el flujo del CU, comparar capturas contra el prototipo de interfaz (artifact de 17 pantallas: `https://claude.ai/artifact/RHnwyzwBt2t2ZjAA7PFK3N`, leerlo con `read_artifact`) y corregir. Después escribir/actualizar el flujo Maestro con sus `testID`.
- **Definition of Done del doc**: criterios de aceptación; PR aprobado por otro; sin errores de tipos; flujo Maestro **sobre la versión web** en verde; si toca datos de salud, pasa por anonimización y queda en auditoría.
- **No hay gate de e2e en ClinAI.** Skillin' bloquea `gh pr create` con un hook hasta que Maestro esté verde; el usuario decidió **no** portarlo. Abrir un PR no depende de que Maestro esté en verde.

---

## 6. Grill

- **Fase 0: cerrado** (decisiones en la sección 3, ADRs 0001–0003, glosario en `docs/GLOSSARY.md`).
- **Fase 1: en curso.** Orden: CU-01 → CU-02 → CU-16/04 → CU-03/17 → CU-06 → CU-07 → CU-08 → CU-09 → CU-12. Cerradas: **CU-01** (épica #11, historias #12–#13; decisiones en el cuerpo de la épica). **CU-02** (épica #16, historias #17–#19 y #21–#25; árbol y consentimiento validados dentro de #18 y #24). P1 es "Inicio del paciente" (va en CU-02); el prototipo de interfaz no tiene pantalla de login. **CU-16** (épica #28, historias #30–#31) y **CU-04** (épica #29, historias #32–#33): correcciones del paciente regeneran el resumen (tanda = 1 de 5), resumen fallido → completa sin resumen automáticamente. **CU-03** (épica #35, historias #37–#39) y **CU-17** (épica #36, historias #40–#41): 4 tipos de estudio, PDF también se analiza (servicio MedGemma extrae la imagen), smoke real de MedGemma solo con imágenes públicas. **CU-06** (épica #42, historias #43–#44): estados de atención vienen del webhook simulado. **CU-07** (épica #46, historias #47–#49): HCE consultada en vivo sin copia, adjuntar estudios requiere consentimiento aceptado, primera apertura de la ficha registrada para el indicador 5. **CU-08** (épica #51, historias #52–#54): un diagnóstico por turno, CIE-10 obligatorio del catálogo (~200 códigos), sellado protegido también por trigger en la base. **CU-09** (épica #55, historias #56–#59): comparación por Claude en la cola, evaluación definitiva, aviso de baja concordancia (>40% no coincide, ≥10 evaluaciones, 30 días) sin desactivar el análisis. **CU-12** (épica #60, historias #61–#63): 8 indicadores con fórmulas en el issue de API, historial ficticio determinístico por flag, admin sin pacientes identificados, CSV, gráficos con React Native Skia. Por épica: criterios de aceptación, estados, permisos, errores, endpoints (contrato), testIDs, carpetas Postman, seeds de Maestro.
- **Fase 2: cerrada.** Épica Cierre #66 (historias #67–#71) y adaptador local de MedGemma #65 (en CU-17). Demo en la notebook (M5 Pro, 64 GB) con Cloudflare Tunnel sobre el dominio propio (`app.` y `api.`) y allowlist de IP; Claude real y MedGemma local en la demo, mocks en CI/Postman/Maestro; `demo:check` reemplaza la suite de humo; app de paciente en TestFlight interno y Play internal testing (no tienda pública: Apple 5.1.1(ix)); **Android entra al alcance** (verificado con Argent, Maestro sigue solo web).
- **Acciones del usuario pendientes:** `ANTHROPIC_API_KEY` en `.env`; aceptar la licencia de MedGemma en Hugging Face; `cloudflared` login y túnel con su cuenta; credenciales de Expo/App Store Connect/Play; regla de lifecycle `ci/` en R2; rotar el token de R2 al cerrar.

Seed acordado: 1 admin; 2 médicos de clínica médica; 5 pacientes con turno con el médico 1 (completa con Rx interpretada, incompleta, urgente, sin iniciar, consentimiento rechazado); 1 paciente de demo con turno mañana; HCE mock con antecedentes, un paciente sin historia y modo "HCE caída" por env. Nombres obviamente ficticios.

## 7. Pendientes

- [x] **P1** — Copiadas 21 rules de `origin/dev` a `.claude/rules/` (sin `lesson-playback-clock`, `sentry-fix-branching`, `native-shared-objects`). `repo-conventions` reescrita para ClinAI. **Los `paths:` del frontmatter todavía apuntan a `apps/mobile/skillin/**` y `supabase/functions/**`**: ajustarlos cuando la Fase 0 fije la estructura. Hook de e2e: **no se porta** (decisión del usuario); también se quitó la mención a `.husky/pre-push` de `maestro-e2e`.
- [x] **P2** — Commit inicial hecho en `main` (el usuario autorizó commitear y pushear en este repo).
- [x] **P3** — Sin recorte: el agente trabaja 24 h.
- [x] **P4** — `docs/`.
- [ ] **P5** — `argent init -y` en este repo + reiniciar sesión.
- [ ] **P6** — Grill Fase 0 → Fase 1 → Fase 2 (sección 6).
- [ ] **P7** — Fase 0 creada: épica #1 con sub-issues #2–#10, dependencias cargadas, proyecto https://github.com/users/LucasPennice/projects/3. Faltan Fase 1 y 2. Crear issues en GitHub (español, épicas CU-XX + Preparación + Cierre, labels `epic`/`story`/`prototipo`).
- [ ] **P8** — R2: bucket `clinai` creado **en jurisdicción Default, no UE** (verificado); credenciales en `.env` y secrets `R2_*` de GitHub cargados; `R2_JURISDICTION` selecciona endpoint. Decisión: `clinai` (Default) para dev y CI con datos ficticios; bucket UE (`R2_JURISDICTION=eu`) recién para el piloto con datos reales. Pendiente: regla de lifecycle `ci/` (la crea el usuario) y rotar el token al cerrar el prototipo (quedó en el historial del chat). Antes: cuenta Anthropic API; (opcional) endpoint MedGemma real para la suite de humo.
- [x] **P9** — CI: ver sección 3.

---

## 8. Hallazgos de entorno y tooling (sutilezas)

- **La sesión anterior corría con `CLAUDE_CONFIG_DIR=~/.claude-personal`.** Por eso **no se cargan** los skills de usuario de `~/.claude/skills` (entre otros `argent-create-e2e`, `argent-ui-testing`, `argent-targets`, `argent-lens`, `to-tickets`, `ship-pr`, `feature-plan-mobile`, `tdd`). Si se quieren, enlazar `~/.claude/skills` en `~/.claude-personal/skills` o arrancar con la config por defecto. Las rules globales de `~/.claude/rules/` sí se cargaban.
- **`grill-with-docs` no aparecía** porque tiene `disable-model-invocation: true` (solo lo dispara el usuario escribiendo `/grill-with-docs`) y porque dependía de `grilling`, que estaba en `~/.claude/skills-removed/`. Ya está restaurada en `.claude/skills/grilling`.
- **Argent**: CLI instalado, tools MCP ausentes en la sesión anterior.
- **Postman CLI**: instalado.
- **GitHub**: la cuenta activa de `gh` es `lucaspennice-torem`; el repo es `LucasPennice/clinai`. La cuenta por defecto lee el repo pero no escribe: para crear issues, labels, PRs o tocar el proyecto usar `GH_TOKEN=$(gh auth token --user LucasPennice)`. El repo es **público**.
- **Memoria del usuario**: verificar features mobile en el simulador iOS antes de darlas por terminadas.

## 9. Preferencias del usuario a respetar

- Respuestas en chat en **español rioplatense**, incluidos los resúmenes finales. Código, commits y títulos de PR en inglés. Issues de ClinAI: **en español** (decisión explícita para este repo; difiere de la convención de Skillin', que es inglés).
- **Cero comentarios** en el código (regla global y lint `no-comments`).
- **Sin unit tests** salvo pedido explícito: los flujos se cubren con Maestro y el backend con Postman.
- Versiones exactas en `package.json` (`expo install` escribe `~`: corregir a mano).
- Planes en formato "broad strokes": qué está mal / qué queremos, qué hacer (impactos), patrón, fuera de alcance, verificar. Sin snippets.
- Trabajo en worktree/rama nueva termina en el skill `ship-pr` (review, preflight, push, PR). Trabajo en el checkout principal lo commitea el usuario.
- Antes de abrir un PR, preguntar a qué rama apunta si no está claro.
- No crear agentes/subagentes salvo que el usuario lo pida.

---

## 10. Resumen del doc Etapa 3 (lo que importa para implementar)

**Organización y problema.** Kineox tiene HCE propia con API REST y portal de turnos. La anamnesis manual consume 3–5 min de turnos de 15–20 min (15–25% de la capacidad). Sede piloto: 5 consultorios, 10–15 médicos, 80–100 turnos/día, adopción esperada 60% (48 pre-consultas/día).

**Stack del doc.** React Native + Expo + RN Web (una base para iOS, Android y web; gráficos con Skia). Node.js + Express. PostgreSQL con campos sensibles cifrados. Redis + BullMQ. Almacenamiento S3-compatible cifrado. MedGemma 4B en Python sobre GPU (piloto: RTX 4090 propia en Argentina, HTTPS con autenticación mutua; el equipo es "encargado del tratamiento", art. 25). Claude API (Sonnet 4.6). Whisper.cpp en el dispositivo (CU-19, fuera del prototipo). Proxy inverso con TLS como única entrada; DB/Redis/storage sin acceso externo. Monorepo npm workspaces con app, API, paquete de dominio (tipos, estados, Zod; nunca código solo de servidor), servicio MedGemma y flujos Maestro. Backend = monolito modular desplegado como dos procesos (API y workers). Repreguntas del chat síncronas; resúmenes, imágenes, notificaciones y envíos a HCE por colas.

**Metodología.** Scrum, sprints de 2 semanas, backlog en GitHub Issues/Projects (épica por CU, sub-issues `story`, iteration field, estimación en horas, roadmap como Gantt, riesgos como issues `risk`). Rama por historia, PR a la principal, CI que verifica tipos y corre Maestro. En CI, Claude y MedGemma con respuestas fijas; smoke de 2–3 flujos contra servicios reales antes de cada review.

**Actores.** Paciente, Médico, Administrador (personas); Sistema de turnos, HCE, LLM (Claude), Mensajería (externos). MedGemma y Whisper **no** son actores (componentes internos).

**Casos de uso del prototipo (flujo principal):**
- CU-01 Iniciar sesión: credenciales → sesión con permisos del rol; inválidas → error + registro; 5 fallidos → bloqueo temporal + auditoría; recuperar contraseña con enlace que vence.
- CU-02 Pre-screening: consentimiento informado que explica el uso de IA; rechazo → cierra y registra, turno sigue con atención tradicional; acepta → primera pregunta del árbol de la especialidad; respuesta prevista → siguiente nodo de la rama; fuera del árbol → anonimiza, LLM genera repregunta; síntoma de alarma definido en el árbol (ej. dolor torácico agudo) → indicación de ir a guardia + pre-consulta urgente; interrumpir guarda progreso, retomar restaura; fin del árbol → cierra e invoca CU-16. En el prototipo: árbol fijo.
- CU-16 Resumen clínico (asíncrono, actores LLM y HCE): consulta antecedentes a HCE; anonimiza anamnesis + antecedentes y envía al LLM; valida campos obligatorios; reidentifica y guarda para CU-04; respuesta inválida → reintenta y si falla deja la transcripción sin resumir y la marca; HCE caída → resumen sin historial, señalado; registra tokens consumidos.
- CU-04 Confirmar resumen: se muestra en lenguaje no técnico; el paciente corrige un dato → se actualiza; confirma → pre-consulta completa y disponible para el médico.
- CU-03 Adjuntar estudio (prototipo: solo Rx de tórax): valida formato y tamaño; rechazo con formatos aceptados; tipo y fecha; cifra, almacena, confirma e invoca CU-17 si el tipo está soportado; eliminar antes del turno cancela el análisis.
- CU-17 Analizar imagen: encola; preprocesa (formato, resolución) y envía a MedGemma; guarda la interpretación **bloqueada**; tipo no soportado → "sin análisis"; falla/timeout → reintenta e informa.
- CU-06 Agenda: turnos del día con estado de pre-consulta; filtro por fecha/estado; abrir ficha.
- CU-07 Resumen pre-consulta (HCE simulada): resumen estructurado; antecedentes consolidados; visor del estudio; transcripción completa; pre-consulta incompleta → muestra lo disponible y lo señala.
- CU-08 Registrar diagnóstico: diagnóstico presuntivo con sugerencia CIE-10 del catálogo; hallazgos por estudio; borrador; confirmar → sellado con fecha y hora, inalterable, habilita CU-09.
- CU-09 Análisis IA y comparación: verifica diagnóstico sellado y muestra la interpretación; sin sellar → bloqueado con indicación; en proceso/fallido → informa estado; comparación (coincidencias, diferencias, hipótesis adicionales); el médico califica la concordancia y comenta; se registra para indicadores.
- CU-12 Dashboard (versión básica): indicadores del período (el médico ve solo los suyos; el admin, la sede); filtros por período, médico, especialidad; detalle de casos; exportar.

**Pantallas del prototipo funcional:** P1 Inicio, P2 Consentimiento, P3 Chat, P4 Adjuntar estudio, P5 Confirmar resumen (paciente, app móvil); M1 Agenda, M2 Resumen pre-consulta, M3 Registrar diagnóstico, M4 Análisis IA y concordancia, M5 Dashboard (médico, web de escritorio). Fuera: P6 Grabar, P7 Mis notas, P8 Resumen post-consulta, M6 Post-consulta con anexo, M7 Editor de árbol, A1 Usuarios y roles, A2 Auditoría.

**Entidades (24 → 26 tablas, + médico–especialidad y opciones de respuesta).** Usuario (rol, estado activo/bloqueado/inactivo, intentos fallidos, último acceso), Paciente (DNI, nacimiento, sexo, teléfono, id HCE), Médico (matrícula, especialidades, id en turnos), Especialidad, Turno (id externo, estados programado/cancelado/en atención/atendido, inicio y fin de atención), Árbol de preguntas (especialidad, autor, versión, estado borrador/publicado/archivado), Nodo (texto, tipo abierta/opción múltiple/escala, inicial, opciones, siguiente por respuesta, marca de alarma), Pre-consulta (turno, versión del árbol, estado sin iniciar/en curso/completa/rechazada, urgente, consentimiento y fecha, inicio y fin), Mensaje de anamnesis (orden, emisor paciente/árbol/LLM, nodo), Resumen clínico (contenido estructurado: motivo, síntomas, evolución, medicación, antecedentes; versión en lenguaje simple; confirmación; incluye HCE sí/no), Estudio (tipo, fecha, ubicación del archivo cifrado, formato, tamaño, estado del análisis), Análisis IA (modelo y versión, interpretación, estado pendiente/completo/fallido/no soportado, bloqueado hasta diagnóstico), Diagnóstico (CIE-10, texto, estado borrador/confirmado, sellado), Hallazgo de estudio, Evaluación de concordancia (coincide/parcial/no coincide, comentario), Resumen post-consulta, Indicación de medicación, Estudio solicitado, Nota del paciente, Punto incorporado, Consentimiento de grabación, Notificación, Evento de auditoría (usuario, acción, entidad, fecha, dispositivo/IP), Consumo de IA (origen, tokens in/out, costo, fecha). Árboles y resúmenes post-consulta versionados; diagnóstico sellado no se modifica; al anonimizar una cuenta borrada sus eventos de auditoría quedan sin usuario.

**Sensibilidad.** Nivel 1 dato de salud identificable (cifrado en tránsito y reposo, acceso por rol y relación, cada lectura auditada, nunca sale sin anonimizar). Nivel 2 dato personal identificatorio (cifrado, seudónimo antes de cualquier envío externo). Nivel 3 operativo (turnos protegidos porque la especialidad revela salud). Nivel 4 solo en dispositivo (audio). Anonimizado: lo que va a Claude, sin nombre, DNI, contacto ni fechas exactas; la reidentificación ocurre solo dentro de ClinAI. Supresión a pedido (Ley 25.326 art. 16) salvo lo ya registrado en la HCE (Ley 26.529).

**Indicadores (dashboard).** 1 Completitud (completas/habilitadas), 2 Tiempo para completar, 3 Duración de consulta con y sin pre-consulta, 4 Concordancia médico vs IA, 5 Uso del resumen (resumen abierto antes de diagnosticar / con pre-consulta completa), 6 Urgentes por período y especialidad, 7 Costo de IA por pre-consulta, 8 Rechazo del consentimiento.

**Seguridad.** Tokens de corta duración, bloqueo tras 5 intentos, recuperación con enlace que vence; autorización por rol y por relación; el bloqueo del análisis IA lo aplica el backend; TLS; cifrado de campos y archivos; auditoría de cada lectura/modificación clínica; todo lo que sale a Claude pasa por anonimización.

**Riesgos altos (exposición ≥ 12).** R01 precisión de MedGemma (limitar a Rx tórax, bloqueo anti-sesgo, desactivar por tipo si "no coincide" > 40%); R03 API HCE distinta a lo supuesto (simulada en el prototipo, colas con reintentos, resumen sin historial); R05 LLM inventa datos (salida estructurada validada, confirmación del paciente, contenido IA marcado); R11 médicos no usan el resumen. R08 anonimización: impacto crítico, servicio único de salida + tests + revisión en cada PR.

**Tamaño.** UCP sistema completo 189,2 → 3.783 h (20 h/UCP); prototipo 88,5 UCP de referencia. Capacidad planificada del prototipo: 3 integrantes × 15 h/semana × 7,6 semanas ≈ 340 h. Contingencia: si un sprint cierra < 70%, el dashboard queda con indicadores 1, 4 y 5 y el flujo central no se recorta; lo decide el PO.

**Inconsistencias del doc (para no arrastrarlas al código).** La matriz comparativa dice inversión USD 41.300 y costo operativo 14.040, mientras el resto del doc dice 44.900 y 14.400. El Plan Base habla de "3.000 tokens de IA mensuales (~150 pre-consultas)", que no cierra con ~5.500 tokens por pre-consulta (son unidades de "token de pre-consulta", no tokens del LLM). Entrega 2 asignaba Whisper a dictado; Etapa 3 lo reasigna a grabar la consulta (CU-19). La carátula dice "TP 2 - nikto y sqlmap" (título heredado).

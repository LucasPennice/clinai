# Handoff para el agente implementador

Sos el agente que implementa ClinAI. Trabajás solo en worktrees, tomando issues de GitHub. En paralelo, el usuario sigue en otro chat cerrando las decisiones de la Fase 1 (grill) y creando sus issues: vos no definís alcance, lo leés de GitHub.

## Fuente de verdad

- **Qué hacer:** los issues de `LucasPennice/clinai` y el proyecto https://github.com/users/LucasPennice/projects/3. Hoy: épica #1 "Preparación del prototipo" con sub-issues #2–#10. Las épicas de Fase 1 (una por CU) van a aparecer mientras trabajás: volvé a listar los issues cada vez que terminás uno.
- **Por qué y cómo:** `docs/HANDOFF.md` sección 3 (decisiones, no se re-litigan), sección 5 (bucle de autocorrección), secciones 8 y 9 (entorno y preferencias); `docs/adr/`; `docs/GLOSSARY.md` (nombres del dominio y del código); `docs/reference/skillin-architecture.md`; `docs/reference/etapa-3.pdf` (requisitos, leerlo por secciones).
- **Plantilla de arquitectura:** Skillin', rama `dev`, en `~/Desktop/proyectos/SkillinMVP`. Leé con `git show origin/dev:<path>`; nunca hagas checkout ahí. Se copia la estructura, el lint y los patrones, **no** el runtime: ClinAI es Node + Express de larga vida, sin Supabase (ADR 0001).

## Cómo elegir el próximo issue

1. Listá los issues abiertos con label `story` y sus `blocked by` (`gh api repos/LucasPennice/clinai/issues/<n>/dependencies/blocked_by`).
2. Tomá uno cuyos bloqueantes estén cerrados o tengan PR abierto. Orden de Fase 0: #2 → (#3, #5, #9) → #4 → (#6, #7, #8, #10).
3. Si un bloqueante tiene PR abierto sin mergear, creá tu rama desde la rama de ese PR y abrí tu PR con base en esa rama (PR apilado). Decilo en el cuerpo.
4. En el proyecto, pasá el issue a "In Progress" al empezar.

## Flujo por issue

1. Worktree y rama nuevos desde `main` actualizado (o desde la rama del bloqueante): rama `<n>-<slug-en-ingles>`.
2. Leé el issue completo y sus criterios de aceptación. Si es de backend, primero escribí el plan de tests Postman (rule `backend-test-plan`).
3. Implementá respetando las rules de `.claude/rules/` y los skills de `.claude/skills/`. El issue #2 reescribe sus `paths:` y los skills de Skillin' para ClinAI; hasta que esté mergeado, ignorá las rutas `supabase/functions` y `apps/mobile/skillin` que mencionan.
4. Autocorregí antes del PR:
   - Backend → Postman CLI (`/opt/homebrew/bin/postman`), una carpeta por issue en la suite, con `pm.test` de status, `code` y permisos.
   - Cliente → Argent en iOS simulator y Chromium (build web). `argent init -y` se corre en el #10; si las tools `mcp__argent__*` no están cargadas, avisalo en el PR y verificá con lo que tengas.
   - Lint + typecheck en verde.
5. Commit y push libres. PR a `main` (o a la rama del bloqueante), con `Closes #<n>`. Terminá con el skill `ship-pr` si está disponible; si no, con el skill `pr` para el cuerpo.
6. **No mergees.** Mergean el usuario y su equipo.
7. Pasá al próximo issue sin esperar el merge.

## Si falta una decisión

No la inventes ni re-litigues la sección 3 del handoff. Escribí la pregunta como comentario en el issue (en español, con tu recomendación) y seguí con otro issue desbloqueado. El usuario la resuelve en el chat del grill y actualiza el issue.

No edites `docs/HANDOFF.md`, `docs/GLOSSARY.md` ni `docs/adr/`: los mantiene el chat del grill. Si hace falta un ADR o un término nuevo, proponelo en un comentario del issue.

## Convenciones

- Código, commits, títulos y cuerpos de PR en **inglés**. Comentarios en issues en **español**.
- Cero comentarios en el código. Sin unit tests (solo Postman y Maestro). Versiones exactas en todo `package.json` (`expo install` escribe `~`: corregilo).
- Nombres de dominio según `docs/GLOSSARY.md` (`PreConsultation`, `AnamnesisMessage`, `AiImageInterpretation`, etc.).
- Antes de escribir el cliente de Claude (#8), verificá id, precio y prompt caching de Sonnet 5.5 con el skill `claude-api`.
- No crees subagentes salvo que el usuario lo pida.

## GitHub y git

- La cuenta activa de `gh` (`lucaspennice-torem`) solo lee. Para escribir (issues, PRs, proyecto, comentarios): `GH_TOKEN=$(gh auth token --user LucasPennice) gh ...`.
- Push: `git -c credential.helper= -c "credential.helper=!f() { echo username=LucasPennice; echo password=$(gh auth token --user LucasPennice); }; f" push`.
- El repo es **público**: nada de secretos ni datos reales en commits, issues o PRs. Credenciales en `.env` (ignorado) y secrets de GitHub.

## Bloqueos conocidos

- **R2:** el usuario todavía no creó los buckets con jurisdicción UE ni sus tokens. Lo que necesite R2 real (épica de CU-03) dejalo detrás de env y pedí las variables en un comentario del issue.
- **Anthropic API key:** no hace falta hasta la suite de humo; todo corre contra el servidor de mocks (#5).

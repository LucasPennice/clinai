# Backend Node de larga vida, sin Supabase

El backend es un proceso Node de larga vida, no edge functions ni Supabase. Copia la arquitectura de capas y el lint de Skillin' (controller → workflow → module → infra, boundaries, `Actor`, `BaseError`), pero no su runtime. Elegimos Node porque es lo que define el doc Etapa 3 (secciones 4 y 12) y porque el sistema necesita trabajo que sigue después de responder (resúmenes con LLM, análisis con MedGemma, reintentos), algo que el modelo de edge functions de Skillin' no permite.

## Considered Options

- Supabase + Deno + Hono como en Skillin': lint, runner de Postman y auth ya resueltos, pero sin trabajo asíncrono y en contra del doc.

## Consequences

- Las rules y skills heredadas que nombran `supabase/functions`, Deno o Supabase Auth hay que adaptarlas: el patrón vale, las rutas y el runtime no.
- Auth, Postgres local, migraciones y el runner de Postman se arman sin `supabase start`.

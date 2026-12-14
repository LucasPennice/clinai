# Cambios del prototipo respecto del documento de la Etapa 3

Este documento lista en qué se aparta el prototipo implementado del documento de la Etapa 3 (`docs/reference/etapa-3.pdf`) y por qué, más las inconsistencias del documento que conviene corregir antes de la entrega. Está pensado para integrarse al TP.

## Decisiones de arquitectura e infraestructura

### Backend en Node.js + Express, sin Supabase

El documento define un servidor Node.js con Express (sección de arquitectura, p. 20 y p. 46), y el prototipo lo respeta: una API Express y un worker de BullMQ sobre Redis que procesan en segundo plano los resúmenes, los análisis de imágenes, las comparaciones y los eventos de turnos.

La estructura de carpetas y las reglas de lint se tomaron de otro proyecto del equipo (Skillin') que corre sobre Supabase. De ese proyecto se copió solo la organización del código, no su plataforma: ClinAI no usa Supabase, y la base es PostgreSQL administrado por la propia API (ADR 0001).

### Claude Sonnet 5.5 en lugar de Sonnet 4.6

El documento estima costos con Claude Sonnet 4.6 (p. 20 y p. 26). El prototipo usa **Claude Sonnet 5.5** (`claude-sonnet-5-5`), el modelo vigente al implementar. Los costos se calculan con el uso real de tokens que devuelve la API en cada llamada, y el indicador "costo de IA por pre-consulta" del dashboard los muestra.

### Almacenamiento de estudios: bucket de desarrollo fuera de la UE

Los estudios se guardan en Cloudflare R2, cifrados por la API antes de subirse. Para el piloto está previsto un **bucket con jurisdicción en la Unión Europea**, porque la Ley 25.326 (art. 12) permite la transferencia a países con protección adecuada y la Disposición 60/2016 incluye a la UE. Durante el desarrollo se usa un **bucket fuera de la UE que solo contiene datos ficticios**.

### MedGemma local en la demo

El documento prevé MedGemma 4B en una GPU en la nube (p. 26). En la demo, **MedGemma 4B corre en la notebook del equipo** (cuantizado, con llama.cpp), así que ninguna imagen sale de la máquina. El servicio también admite un endpoint de Hugging Face, que se elige por configuración, y en las pruebas automáticas responde con interpretaciones fijas.

### La demo se publica con Cloudflare Tunnel y restricción por IP

La API y la web corren en la notebook y se publican en el dominio del equipo (la web en el dominio y la API en `api.`) a través de Cloudflare Tunnel. Una regla de Cloudflare deja pasar solo las IPs autorizadas.

### Android publicado

El documento plantea una base de código para iOS, Android y web (p. 38 y p. 46), pero el alcance del prototipo contemplaba iOS y web. **Android entra al alcance**: la app de paciente se distribuye por **TestFlight interno** (iOS) y **Play internal testing** (Android), sin publicación en las tiendas públicas. Apple exige que una app de salud la publique la entidad que presta el servicio (guía 5.1.1(ix)), y eso corresponde a la clínica, no al equipo.

### Gráficos con React Native Skia

Los gráficos del dashboard de indicadores se dibujan con **React Native Skia**, como indica el documento (p. 46), y funcionan igual en web y en el celular.

## Cambios de producto

### Regeneración del resumen al corregir

Cuando el paciente corrige una sección del resumen, Claude **regenera el resumen completo** con la corrección. Cada tanda de correcciones cuenta como una de las 5 disponibles. Si la generación falla, la pre-consulta se da por completa sin resumen automático, y el médico ve la conversación.

### Posible alarma detectada por la IA

Además de los síntomas de alarma del árbol de preguntas, una repregunta de Claude puede marcar una **posible alarma**. La pre-consulta queda urgente y el médico ve de dónde salió la alarma (*Detectado por el árbol de preguntas* o *Detectado por la IA*).

### P1 es el inicio del paciente; no hay pantalla de login en el prototipo de interfaz

La pantalla P1 del documento es el **inicio del paciente** (su próximo turno y el estado de la pre-consulta). El prototipo de interfaz no tiene pantalla de login. La app sí tiene login por email y contraseña, con bloqueo temporal tras 5 intentos fallidos.

### También se analizan los PDF

Además de imágenes PNG y JPEG, el paciente puede adjuntar un **PDF**. El servicio de MedGemma toma la imagen más grande del PDF (una radiografía escaneada) o, si no tiene imágenes, renderiza la primera página, y analiza eso.

## Inconsistencias del documento a corregir

| Dónde | Qué dice | Qué debería decir |
|---|---|---|
| Carátula (p. 1) | Título "TP 2 - nikto y sqlmap" | El título del proyecto: "Pre-screening conversacional, análisis de imágenes médicas y comparación diagnóstica médico-modelo" |
| Comparación de alternativas (p. 29) | Inversión inicial de ClinAI: USD 41.300 | USD 44.900, el costo total de desarrollo de la p. 26 y el usado en el análisis costo-beneficio (p. 27) y en la conclusión (p. 29) |
| Comparación de alternativas (p. 29) | Costo anual de ClinAI: USD 14.040 (operativo) | USD 14.400: USD 1.200 por mes × 12 (p. 26 y p. 27) |
| Plan Base (p. 30) | "Hasta 3.000 tokens de IA mensuales (equivalente a ~150 pre-consultas conversacionales con resumen clínico)" | 3.000 tokens no alcanzan ni para una pre-consulta: cada una (conversación con repreguntas más el resumen) usa varios miles de tokens. Expresar el límite en pre-consultas (~150 por mes) o recalcular los tokens con el consumo medido por el indicador de costo de IA |

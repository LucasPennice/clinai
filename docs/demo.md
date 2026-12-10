# Guion de la demo de ClinAI

Recorrido de unos 15 minutos: el paciente completa su pre-consulta desde el celular o la web, el médico la usa en la web para diagnosticar y comparar con la IA, y el administrador ve los indicadores. Todos los datos son ficticios.

## Antes de presentar (en la notebook)

1. Terminal 1: `npm run medgemma:local-model` (MedGemma 4B corriendo en la notebook).
2. Terminal 2: `npm run demo:up` (API, worker, web y túnel).
3. `npm run demo:check`: recorre una pre-consulta completa con Claude y MedGemma reales y muestra un `OK` por paso. Al terminar deja la base como recién reseteada. Si un paso dice `FAIL`, el mensaje dice qué falta (túnel, regla de IP, MedGemma, clave de Claude).
4. Si alguien tocó la demo después del check: `npm run demo:reset`.

Cuentas (la contraseña es `SEED_PASSWORD` del `.env`):

| Rol | Email | Dónde |
|---|---|---|
| Paciente de demo (Demo Ficticio) | `paciente6@clinai.test` | App en el celular (TestFlight / Play) o `app.<dominio>` |
| Médica (Prueba Uno, clínica médica) | `medico1@clinai.test` | `app.<dominio>` en la computadora |
| Administrador | `admin@clinai.test` | `app.<dominio>` en la computadora |

Abrí la web solo desde una red permitida: desde cualquier otra IP Cloudflare bloquea `app.` y `api.` (se puede mostrar con el celular en datos móviles).

## 1. Paciente: la pre-consulta (5 minutos)

El paciente de demo tiene un turno mañana con la Dra. Prueba Uno. La pre-consulta se habilita 24 horas antes.

1. Iniciá sesión como paciente. En el inicio aparece **Próximo turno** con **Pre-consulta pendiente**. Tocá **Completar pre-consulta**.
   - *Qué contar:* el paciente responde desde su casa, antes del turno; el médico llega con la información ordenada.
2. **Antes de empezar**: el consentimiento explica qué hace la IA y qué datos usa. Tocá **Acepto y empiezo**.
   - *Qué contar:* sin consentimiento no hay IA; si el paciente no acepta, el médico lo ve y atiende como siempre.
3. La conversación es un árbol de preguntas clínicas con opciones. En el motivo de consulta elegí **Otro** y escribí algo propio, por ejemplo *"Tengo tos seca y un poco de fiebre desde hace tres días"*.
4. Claude hace una **repregunta** sobre lo que escribiste, marcada *Pregunta generada por el asistente con IA*. Respondela con una de sus opciones.
   - *Qué contar:* la IA solo repregunta cuando el paciente se sale de las opciones; el resto es un árbol fijo validado. A Claude le llegan los datos seudonimizados: sin nombre, DNI ni email.
5. Seguí respondiendo hasta el final. Si una respuesta es de alarma (por ejemplo, dolor de pecho intenso), la pre-consulta queda marcada **Urgente** para el médico.
6. **¿Tenés estudios recientes?**: tocá **Adjuntar estudio**, elegí *Rx de tórax* y subí una imagen de radiografía pública.
   - *Qué contar:* el archivo se cifra antes de guardarse. MedGemma lo interpreta en la notebook, la imagen no sale de la máquina, y el médico no ve esa interpretación hasta sellar su propio diagnóstico.
7. **Tu resumen**: Claude escribe un resumen en lenguaje simple. Mostrá **Corregir** en una sección (hay hasta 5 correcciones) y después **Confirmar y enviar**.
   - *Qué contar:* el paciente valida lo que va a leer el médico; si corrige, el resumen se regenera.

## 2. Médica: el turno (6 minutos)

El turno del paciente de demo es mañana y un diagnóstico solo se registra el día del turno. Por eso esta parte se hace con **Completa Ficticio**, que tiene turno hoy, la pre-consulta completa y una Rx ya interpretada.

1. Iniciá sesión como médica en la computadora. **Agenda de hoy** muestra los turnos con su estado: completa, en curso, **Urgente**, sin iniciar, sin pre-consulta. Mostrá los filtros **Completas** y **Urgentes**.
   - Para mostrar lo que hizo el paciente de demo: **Día siguiente** (flecha) → su turno aparece con la pre-consulta completa, el resumen y el estudio.
2. Abrí **Completa Ficticio** (**Abrir**). La ficha muestra el **Resumen clínico** (*Generado por IA · confirmado por el paciente*), los **Síntomas de alarma** con su origen (árbol o IA), la conversación completa, la historia clínica traída en vivo de la HCE y los estudios con su visor.
   - *Qué contar:* el médico ve todo antes de entrar al consultorio; cada apertura de la ficha y de un estudio queda auditada.
3. **Registrar diagnóstico**: buscá el diagnóstico en el catálogo CIE-10 (por ejemplo *neumonía*), escribí un hallazgo para la Rx y tocá **Confirmar diagnóstico** → **Confirmar y sellar**.
   - *Qué contar:* el diagnóstico queda sellado con fecha y hora y no se puede modificar (lo protege también la base de datos). Recién ahí se desbloquea el análisis de la IA: así la IA no condiciona el criterio del médico.
4. **Tu diagnóstico y el análisis IA**: a la izquierda, tu diagnóstico; a la derecha, la **Interpretación de MedGemma** (*Asistencia, no diagnóstico*). Abajo, la comparación de Claude: **Coincidencias**, **Diferencias** y **Hallazgos adicionales de la IA**.
5. Respondé **¿Cómo calificás la concordancia?** (por ejemplo **Coincide parcialmente**) y **Guardar y volver a la agenda**.
   - *Qué contar:* esa calificación alimenta el indicador de concordancia; si baja de cierto umbral, el sistema avisa.
6. En la barra lateral, **Indicadores**: los indicadores de la médica, con el detalle de sus casos.

## 3. Administrador: indicadores (2 minutos)

1. Iniciá sesión como administrador. La pantalla de inicio es **Indicadores** de toda la clínica: completitud de la pre-consulta, tiempo para completarla, duración de la consulta con y sin pre-consulta, concordancia con la IA, uso del resumen, urgencias detectadas, costo de IA por pre-consulta y rechazo del consentimiento.
2. Filtrá por período, médico y especialidad. Tocá una tarjeta para ver sus casos: el administrador **no ve nombres de pacientes**.
3. **Exportar** descarga un CSV con el filtro actual.
   - *Qué contar:* los datos de la historia son ficticios y se generan de forma determinística para que la demo siempre muestre lo mismo.

## Qué contar de seguridad e IA (resumen)

- **Datos sensibles cifrados**: los campos clínicos y personales se cifran en la base (AES-256-GCM) y los estudios se cifran antes de guardarse.
- **Seudonimización**: a Claude nunca le llegan nombre, DNI ni email; la reidentificación ocurre dentro de ClinAI.
- **MedGemma local**: las imágenes se interpretan en la notebook; ninguna sale de la máquina.
- **La IA asiste, no decide**: la interpretación se ve recién después de que el médico sella su diagnóstico, y el médico califica cuánto coincide.
- **Acceso restringido**: la demo solo se abre desde IPs permitidas (Cloudflare), con sesión por rol; un médico que entra desde el celular ve *Ingresá desde la web*.
- **Auditoría**: lecturas de ficha, estudios, diagnósticos e indicadores quedan registradas con usuario, IP y dispositivo.

## Si algo falla en vivo

| Síntoma | Qué hacer |
|---|---|
| La repregunta o el resumen no llegan | Esperá unos segundos; si dice que no se pudo, **Reintentar** o **Seguir con la próxima pregunta**. La pre-consulta se completa igual sin resumen. |
| *El análisis todavía se está procesando* | MedGemma tarda unos segundos por imagen; revisá que la terminal 1 siga corriendo. |
| La web no abre | Revisá que estés en una red permitida y que `npm run demo:up` siga arriba (`docker compose --profile demo ps`). |
| Los datos quedaron tocados | `npm run demo:reset` y volvé a iniciar sesión. |

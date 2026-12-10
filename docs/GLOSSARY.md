# ClinAI

Plataforma de soporte clínico del Instituto Médico Kineox: el paciente completa una pre-consulta antes de su turno y el médico llega a la consulta con un resumen, el historial y el estudio analizado. Términos en español; entre paréntesis, el nombre que usa el código.

## Turnos y pre-consulta

**Turno** (`Appointment`):
La cita de un paciente con un médico, tal como la informa el sistema de turnos de Kineox, que sigue siendo su fuente de verdad.
_Evitar_: cita, consulta (para el turno)

**Estado de atención del turno**:
Si el turno está programado, en atención o atendido, según informa el sistema de turnos; marca el inicio y el fin de la consulta.

**Pre-consulta del turno** (`PreConsultation`):
El expediente previo de un turno: consentimiento, conversación de anamnesis, estudios adjuntos, resumen clínico y su estado. Hay una por turno.
_Evitar_: pre-screening, pre-consulta suelta en el código

**Pre-consulta habilitada**:
Pre-consulta cuyo turno empieza dentro de las próximas 24 horas; antes de eso el paciente no puede iniciarla.
_Evitar_: pre-consulta activa, abierta

**Pre-consulta completa**:
Pre-consulta cuyo resumen clínico ya confirmó el paciente. Terminar la conversación de anamnesis no alcanza.
_Evitar_: pre-consulta terminada, finalizada

**Pre-consulta incompleta**:
Cómo ve el médico una pre-consulta que sigue en curso cuando llega la hora del turno. No es un estado propio.

**Pre-consulta rechazada**:
Pre-consulta cuyo consentimiento informado de IA el paciente rechazó; es definitivo para ese turno.

**Pre-consulta urgente**:
Pre-consulta en la que el paciente reportó un síntoma de alarma.
_Evitar_: alerta, prioridad

**Consentimiento informado de IA** (`AiConsent`):
La aceptación o el rechazo del paciente al uso de IA en la pre-consulta de un turno. Rechazarlo deja el turno con atención tradicional.
_Evitar_: términos y condiciones

## Conversación

**Conversación de anamnesis** (`AnamnesisConversation`):
El intercambio de preguntas y respuestas entre el paciente, el árbol y la IA dentro de una pre-consulta.
_Evitar_: chat, anamnesis suelta

**Mensaje de anamnesis** (`AnamnesisMessage`):
Una pregunta o respuesta de la conversación de anamnesis, con su emisor: paciente, árbol o IA.

**Árbol de preguntas por especialidad** (`QuestionTree`):
El guion versionado de preguntas que sigue la conversación de anamnesis para una especialidad.
_Evitar_: cuestionario, formulario

**Nodo de pregunta** (`QuestionNode`):
Una pregunta del árbol, con sus respuestas previstas y la pregunta que sigue a cada una. Es de uno de cuatro tipos: abierta, opción única, selección múltiple o escala.

**Nodo de opción única**:
Nodo donde el paciente elige una sola respuesta, y cada respuesta puede llevar a un nodo distinto.
_Evitar_: opción múltiple (el doc lo usa en este sentido y se confunde con selección múltiple)

**Nodo de selección múltiple**:
Nodo donde el paciente puede elegir varias respuestas; todas llevan al mismo nodo siguiente.

**Síntoma de alarma** (`AlarmSymptom`):
Respuesta marcada en un nodo del árbol que vuelve urgente la pre-consulta e indica al paciente ir a la guardia.
_Evitar_: red flag

**Posible alarma detectada por IA**:
Marca que pone la IA al generar una repregunta cuando el texto libre del paciente sugiere un síntoma de alarma que el árbol no capturó. Vuelve urgente la pre-consulta, y el médico ve que la marca vino de la IA y no del árbol.

**Repregunta generada por IA** (`AiFollowUpQuestion`):
Pregunta que genera el LLM cuando el paciente elige "Otro" en un nodo de opción múltiple y escribe su respuesta. Hasta dos por nodo.

**Repregunta pendiente**:
Situación de la conversación en la que la repregunta generada por IA no pudo obtenerse y el paciente elige entre reintentar o seguir con la próxima pregunta del árbol.

## Resumen y estudios

**Resumen clínico de pre-consulta** (`PreConsultationSummary`):
Resumen estructurado de la pre-consulta para el médico, con su versión en lenguaje simple que el paciente corrige y confirma.
_Evitar_: resumen suelto, informe

**Versión del resumen** (`PreConsultationSummaryVersion`):
Cada resumen clínico de pre-consulta que genera la IA: la primera al terminar la conversación y una nueva por cada tanda de correcciones del paciente. Las anteriores se conservan.

**Corrección del paciente** (`PatientCorrection`):
Texto literal con el que el paciente corrige una sección de la versión en lenguaje simple del resumen. Queda incorporada a una nueva versión o, si la regeneración falla, sin incorporar; el médico la ve siempre.
_Evitar_: edición, feedback

**Pre-consulta completa sin resumen**:
Pre-consulta cuya conversación terminó pero cuyo resumen no pudo generarse; el médico ve la conversación completa con esa marca.

**Discrepancia HCE–paciente**:
Diferencia entre lo que el paciente contó en la conversación y lo que registra la HCE, que el resumen muestra al médico sin decidir cuál es correcta.

**Consumo de IA** (`AiUsage`):
Registro de cada llamada a un modelo de IA: origen, pre-consulta, tokens de entrada y salida, y costo estimado.

**Estudio adjunto** (`AttachedStudy`):
Imagen médica que el paciente sube a su pre-consulta; en el prototipo, solo radiografía de tórax.
_Evitar_: archivo, adjunto

**Interpretación de imagen por IA** (`AiImageInterpretation`):
Lo que MedGemma devuelve sobre un estudio adjunto, con su estado.
_Evitar_: análisis IA, informe IA

**Interpretación bloqueada**:
Interpretación de imagen por IA que el médico no puede ver hasta sellar su diagnóstico, para no anclarse en ella.

## Diagnóstico

**Diagnóstico presuntivo** (`Diagnosis`):
La hipótesis diagnóstica del médico para un turno, con su código CIE-10 y los hallazgos por estudio.

**Diagnóstico sellado**:
Diagnóstico presuntivo confirmado por el médico, con fecha y hora, que ya no puede modificarse.
_Evitar_: diagnóstico cerrado, final

**Evaluación de concordancia médico–IA** (`ConcordanceEvaluation`):
La calificación del médico (coincide, parcial, no coincide) y su comentario sobre la interpretación de imagen por IA frente a su diagnóstico sellado.
_Evitar_: feedback, rating

**Comparación médico–IA**:
Contraste generado por IA entre el diagnóstico sellado con sus hallazgos y la interpretación de imagen por IA: coincidencias, diferencias e hipótesis adicionales de la IA. No decide quién tiene razón.

**Aviso de baja concordancia**:
Advertencia que acompaña la interpretación de imagen por IA cuando, en los últimos 30 días, más del 40% de las evaluaciones de ese tipo de estudio fueron "no coincide". El análisis nunca se desactiva.

## Privacidad

**Datos seudonimizados para IA**:
Lo que efectivamente sale de ClinAI hacia el LLM: sin nombre, DNI, contacto ni fechas exactas, con seudónimos que solo ClinAI puede revertir.
_Evitar_: datos anonimizados

**Reidentificación**:
Volver a asociar a su paciente, dentro de ClinAI, lo que devolvió el LLM sobre datos seudonimizados.

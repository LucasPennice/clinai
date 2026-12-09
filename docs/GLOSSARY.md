# ClinAI

Plataforma de soporte clínico del Instituto Médico Kineox: el paciente completa una pre-consulta antes de su turno y el médico llega a la consulta con un resumen, el historial y el estudio analizado. Términos en español; entre paréntesis, el nombre que usa el código.

## Turnos y pre-consulta

**Turno** (`Appointment`):
La cita de un paciente con un médico, tal como la informa el sistema de turnos de Kineox, que sigue siendo su fuente de verdad.
_Evitar_: cita, consulta (para el turno)

**Pre-consulta del turno** (`PreConsultation`):
El expediente previo de un turno: consentimiento, conversación de anamnesis, estudios adjuntos, resumen clínico y su estado. Hay una por turno.
_Evitar_: pre-screening, pre-consulta suelta en el código

**Pre-consulta habilitada**:
Pre-consulta cuyo turno empieza dentro de las próximas 24 horas; antes de eso el paciente no puede iniciarla.
_Evitar_: pre-consulta activa, abierta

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
Una pregunta del árbol, con sus respuestas previstas y la pregunta que sigue a cada una.

**Síntoma de alarma** (`AlarmSymptom`):
Respuesta marcada en un nodo del árbol que vuelve urgente la pre-consulta e indica al paciente ir a la guardia.
_Evitar_: red flag

**Repregunta generada por IA** (`AiFollowUpQuestion`):
Pregunta que genera el LLM cuando la respuesta del paciente queda fuera de las previstas por el árbol.

## Resumen y estudios

**Resumen clínico de pre-consulta** (`PreConsultationSummary`):
Resumen estructurado de la pre-consulta para el médico, con su versión en lenguaje simple que el paciente corrige y confirma.
_Evitar_: resumen suelto, informe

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

## Privacidad

**Datos seudonimizados para IA**:
Lo que efectivamente sale de ClinAI hacia el LLM: sin nombre, DNI, contacto ni fechas exactas, con seudónimos que solo ClinAI puede revertir.
_Evitar_: datos anonimizados

**Reidentificación**:
Volver a asociar a su paciente, dentro de ClinAI, lo que devolvió el LLM sobre datos seudonimizados.

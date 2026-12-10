import { QuestionNodeType } from '@clinai/domain';

export type MedicalTreeNodeKey =
  | 'N1'
  | 'N2'
  | 'N2b'
  | 'N3'
  | 'N4'
  | 'N5'
  | 'N5b'
  | 'N6'
  | 'N7'
  | 'N8'
  | 'N9'
  | 'N9b'
  | 'N10'
  | 'N11'
  | 'N12';

interface OptionFlags {
  isAlarmSymptom?: boolean;
  isExclusive?: boolean;
  isOther?: boolean;
}

interface SingleChoiceNode {
  type: QuestionNodeType.SingleChoice;
  text: string;
  options: (OptionFlags & { text: string; next: MedicalTreeNodeKey })[];
}

interface MultipleSelectionNode {
  type: QuestionNodeType.MultipleSelection;
  text: string;
  next: MedicalTreeNodeKey;
  options: (OptionFlags & { text: string })[];
}

interface FreeAnswerNode {
  type: QuestionNodeType.Open | QuestionNodeType.Scale;
  text: string;
  next: MedicalTreeNodeKey | null;
}

export type MedicalTreeNode = SingleChoiceNode | MultipleSelectionNode | FreeAnswerNode;

export type MedicalTreeOption = OptionFlags & { text: string; next?: MedicalTreeNodeKey };

export const MEDICAL_TREE_INITIAL_NODE: MedicalTreeNodeKey = 'N1';

export const MEDICAL_TREE: Record<MedicalTreeNodeKey, MedicalTreeNode> = {
  N1: {
    type: QuestionNodeType.SingleChoice,
    text: '¿Cuál es el motivo principal de tu consulta?',
    options: [
      { text: 'Dolor', next: 'N2' },
      { text: 'Fiebre, tos o síntomas respiratorios', next: 'N5' },
      { text: 'Problemas digestivos', next: 'N6' },
      { text: 'Control de rutina o traer estudios', next: 'N10' },
      { text: 'Otro', next: 'N3', isOther: true }
    ]
  },
  N2: {
    type: QuestionNodeType.SingleChoice,
    text: '¿Dónde sentís el dolor?',
    options: [
      { text: 'Cabeza', next: 'N3' },
      { text: 'Pecho', next: 'N2b' },
      { text: 'Abdomen', next: 'N3' },
      { text: 'Espalda o articulaciones', next: 'N3' },
      { text: 'Otro', next: 'N3', isOther: true }
    ]
  },
  N2b: {
    type: QuestionNodeType.SingleChoice,
    text: '¿El dolor de pecho es intenso, opresivo o se extiende al brazo, cuello o mandíbula?',
    options: [
      { text: 'Sí', next: 'N3', isAlarmSymptom: true },
      { text: 'No', next: 'N3' }
    ]
  },
  N3: {
    type: QuestionNodeType.SingleChoice,
    text: '¿Desde cuándo te pasa?',
    options: [
      { text: 'Menos de 24 h', next: 'N4' },
      { text: 'De 1 a 7 días', next: 'N4' },
      { text: 'De 1 a 4 semanas', next: 'N4' },
      { text: 'Más de un mes', next: 'N4' }
    ]
  },
  N4: {
    type: QuestionNodeType.Scale,
    text: '¿Qué tan intensa es la molestia hoy, del 0 al 10?',
    next: 'N7'
  },
  N5: {
    type: QuestionNodeType.SingleChoice,
    text: '¿Cuál es el síntoma que más te molesta?',
    options: [
      { text: 'Fiebre', next: 'N3' },
      { text: 'Tos', next: 'N3' },
      { text: 'Dolor de garganta', next: 'N3' },
      { text: 'Congestión', next: 'N3' },
      { text: 'Falta de aire', next: 'N5b' },
      { text: 'Otro', next: 'N3', isOther: true }
    ]
  },
  N5b: {
    type: QuestionNodeType.SingleChoice,
    text: '¿La falta de aire aparece en reposo o te impide hablar con normalidad?',
    options: [
      { text: 'Sí', next: 'N3', isAlarmSymptom: true },
      { text: 'No', next: 'N3' }
    ]
  },
  N6: {
    type: QuestionNodeType.SingleChoice,
    text: '¿Qué síntoma digestivo tenés?',
    options: [
      { text: 'Náuseas o vómitos', next: 'N3' },
      { text: 'Diarrea', next: 'N3' },
      { text: 'Dolor de panza', next: 'N3' },
      { text: 'Acidez', next: 'N3' },
      { text: 'Sangre en el vómito o en la materia fecal', next: 'N3', isAlarmSymptom: true },
      { text: 'Otro', next: 'N3', isOther: true }
    ]
  },
  N7: {
    type: QuestionNodeType.MultipleSelection,
    text: 'En las últimas horas, ¿tuviste alguno de estos?',
    next: 'N8',
    options: [
      { text: 'Desmayo o pérdida de conocimiento', isAlarmSymptom: true },
      { text: 'Dificultad para hablar o debilidad de un lado del cuerpo', isAlarmSymptom: true },
      { text: 'Sangrado abundante', isAlarmSymptom: true },
      { text: 'Ninguno', isExclusive: true },
      { text: 'Otro', isOther: true }
    ]
  },
  N8: {
    type: QuestionNodeType.Open,
    text: '¿Qué medicamentos tomás actualmente? Si sabés la dosis, sumala. Si no tomás ninguno, escribí "ninguno".',
    next: 'N9'
  },
  N9: {
    type: QuestionNodeType.SingleChoice,
    text: '¿Tenés alguna alergia?',
    options: [
      { text: 'No tengo alergias conocidas', next: 'N11' },
      { text: 'Sí, a medicamentos', next: 'N9b' },
      { text: 'Sí, a otra cosa', next: 'N9b' }
    ]
  },
  N9b: {
    type: QuestionNodeType.Open,
    text: '¿A qué sos alérgico o alérgica y qué te pasa cuando tenés contacto?',
    next: 'N11'
  },
  N10: {
    type: QuestionNodeType.Open,
    text: 'Contanos qué querés controlar o qué estudios vas a traer.',
    next: 'N8'
  },
  N11: {
    type: QuestionNodeType.MultipleSelection,
    text: '¿Tenés alguna enfermedad crónica diagnosticada?',
    next: 'N12',
    options: [
      { text: 'Hipertensión' },
      { text: 'Diabetes' },
      { text: 'Asma o EPOC' },
      { text: 'Enfermedad del corazón' },
      { text: 'Ninguna', isExclusive: true },
      { text: 'Otro', isOther: true }
    ]
  },
  N12: {
    type: QuestionNodeType.Open,
    text: '¿Hay algo más que quieras que tu médico sepa antes de la consulta?',
    next: null
  }
};

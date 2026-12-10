import { StudyFormat } from '@clinai/domain';

const SIGNATURES: { format: StudyFormat; bytes: number[] }[] = [
  { format: StudyFormat.Jpg, bytes: [0xff, 0xd8, 0xff] },
  { format: StudyFormat.Png, bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { format: StudyFormat.Pdf, bytes: [0x25, 0x50, 0x44, 0x46, 0x2d] }
];

export const detectStudyFormat = (content: Buffer): StudyFormat | null =>
  SIGNATURES.find(({ bytes }) => bytes.every((byte, index) => content[index] === byte))?.format ??
  null;

import { and, asc, eq, isNull } from 'drizzle-orm';
import type { AttachedStudyForPatientDto, PreConsultation } from '@clinai/domain';
import { db } from '@backend/infra/db.ts';
import { attachedStudies } from '@backend/schema/index.ts';

const listForPatient = (
  preConsultationId: PreConsultation['id']
): Promise<AttachedStudyForPatientDto[]> =>
  db
    .select({
      id: attachedStudies.id,
      type: attachedStudies.type,
      studyDate: attachedStudies.studyDate,
      mimeType: attachedStudies.mimeType,
      sizeBytes: attachedStudies.sizeBytes
    })
    .from(attachedStudies)
    .where(
      and(
        eq(attachedStudies.preConsultationId, preConsultationId),
        isNull(attachedStudies.deletedAt)
      )
    )
    .orderBy(asc(attachedStudies.createdAt));

export const studyRepository = { listForPatient };

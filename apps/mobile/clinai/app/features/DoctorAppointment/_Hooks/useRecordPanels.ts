import { useState } from 'react';
import type { AttachedStudyForDoctorDto } from '@clinai/domain';

export function useRecordPanels() {
  const [isConversationOpen, setIsConversationOpen] = useState(false);
  const [viewedStudy, setViewedStudy] = useState<AttachedStudyForDoctorDto | null>(null);

  return {
    isConversationOpen,
    viewedStudy,
    openConversation: () => setIsConversationOpen(true),
    closeConversation: () => setIsConversationOpen(false),
    openStudy: setViewedStudy,
    closeStudy: () => setViewedStudy(null)
  };
}

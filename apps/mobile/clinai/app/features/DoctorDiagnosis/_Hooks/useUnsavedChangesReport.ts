import { useEffect } from 'react';

export function useUnsavedChangesReport(
  hasUnsavedChanges: boolean,
  onUnsavedChangesChange: (hasUnsavedChanges: boolean) => void
) {
  useEffect(() => {
    onUnsavedChangesChange(hasUnsavedChanges);
  }, [hasUnsavedChanges, onUnsavedChangesChange]);

  useEffect(() => () => onUnsavedChangesChange(false), [onUnsavedChangesChange]);
}

import { UserRole } from '@clinai/domain';
import { useCurrentUserQuery } from '@mobile/data/api/auth/useCurrentUserQuery';

const useSessionRole = () => useCurrentUserQuery().currentUser?.role ?? null;

export const useIsPatientSession = () => useSessionRole() === UserRole.Patient;

export const useIsDoctorSession = () => useSessionRole() === UserRole.Doctor;

export const useIsSignedOut = () => {
  const role = useSessionRole();

  return role !== UserRole.Patient && role !== UserRole.Doctor;
};

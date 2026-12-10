import { useCurrentUserQuery } from '@mobile/data/api/auth/useCurrentUserQuery';

export function useDoctorSidebar() {
  const { currentUser } = useCurrentUserQuery();

  return {
    doctorName: currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : '',
    specialtyLabel: currentUser?.specialtyNames.join(', ') ?? ''
  };
}

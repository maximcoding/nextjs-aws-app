import { useContext } from 'react';
import { UserProfileContext } from '@/src/context/userProfile.context';

export const useUserProfileContext = () => {
  const context = useContext(UserProfileContext);
  if (context === undefined) {
    throw new Error('useUserProfileContext must be used within a UserProfileContext');
  }
  return context;
};

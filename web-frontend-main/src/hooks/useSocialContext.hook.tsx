import { useContext } from 'react';
import { SocialContext } from '@/src/context/social.context';

export const useSocialContext = () => {
  const context = useContext(SocialContext);
  if (context === undefined) {
    throw new Error('useSocialContext must be used within a SocialContext');
  }

  return context;
};

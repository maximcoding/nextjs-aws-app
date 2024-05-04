import { useEffect } from 'react';

import { useSocialContent } from '../../shared/context/SocialContentContext';
import { useUserProfile } from '../../shared/context/UserProfileContext';
import { SocialType } from '../../types/api';
import {
  countPostsFromPeriod,
  countSocialContentByType,
} from './countSocialContentByType';
import { getConnectionCreationTime } from './getConnectionTime';

type UseSocialAssetsDescription = {
  facebook: string;
  instagram: string;
};

export const useSocialAssetsDescription = (
  partiallyIntegrated?: boolean | null
): UseSocialAssetsDescription => {
  const { userProfile } = useUserProfile();
  const { socialContent, fetchSocialContent, isFetching, isInitialized } =
    useSocialContent();

  useEffect(() => {
    if (isInitialized) {
      return;
    }
    fetchSocialContent();
  }, [fetchSocialContent, isInitialized]);

  const facebookContentQuantity = countSocialContentByType(
    socialContent,
    SocialType.Facebook
  );
  const instagramContentQuantity = countSocialContentByType(
    socialContent,
    SocialType.Instagram
  );

  const postsFromLasts60DaysFromFacebook = countPostsFromPeriod({
    contents: socialContent,
    numberOfDays: 60,
    type: SocialType.Facebook,
    fromDate: new Date(),
  });
  const postsFromLasts60DaysFromInstagram = countPostsFromPeriod({
    contents: socialContent,
    numberOfDays: 60,
    type: SocialType.Instagram,
    fromDate: new Date(),
  });

  const facebookConnectionCreatedAt = getConnectionCreationTime(
    userProfile,
    SocialType.Facebook
  );
  const instagramConnectionCreatedAt = getConnectionCreationTime(
    userProfile,
    SocialType.Instagram
  );

  if (partiallyIntegrated) {
    return {
      facebook: `Mannualy connected on ${facebookConnectionCreatedAt}`,
      instagram: `Mannualy connected on ${instagramConnectionCreatedAt}`,
    };
  }

  if (isFetching) {
    return {
      facebook: 'loading...',
      instagram: 'loading...',
    };
  }
  return {
    facebook: `${facebookContentQuantity} Posts, Synced on ${facebookConnectionCreatedAt}, ${postsFromLasts60DaysFromFacebook} New Posts (last 60 days)`,
    instagram: `${instagramContentQuantity} Posts, Synced on ${instagramConnectionCreatedAt}, ${postsFromLasts60DaysFromInstagram} New Posts (last 60 days)`,
  };
};

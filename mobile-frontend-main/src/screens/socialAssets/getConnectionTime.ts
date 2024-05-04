import { format } from 'date-fns';

import { UserProfile } from '../../shared/context/UserProfileContext';
import { SocialType } from '../../types/api';

export const getConnectionCreationTime = (
  userProfile: UserProfile,
  type: SocialType
) => {
  const userGroup = userProfile.groups.find((group) =>
    group.socials?.find((social) => social.type === type)
  );
  if (!userGroup) {
    return null;
  }

  const userSocial = userGroup.socials?.find((social) => social.type === type);
  if (!userSocial) {
    return null;
  }
  return format(new Date(userSocial.createdAt), 'MMM d y');
};

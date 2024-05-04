import { UserProfileStore } from '../../shared/context/UserProfileContext';
import { SocialContent, Store } from '../../types/api';
import { SinglePageContent } from '../../types/social';

export const fromSocialContentToPageContent = (
  socialContent: SocialContent
): SinglePageContent => {
  return {
    id: socialContent?.id,
    remoteId: socialContent.remoteId,
    description: socialContent.message as string,
    imageURL: socialContent.image as string,
    source: socialContent.socialType,
    createTime: socialContent.createTime,
  };
};

export const fromStoreToUserProfileStore = (store: Store): UserProfileStore => {
  return {
    id: store.id,
    type: store.pos?.type,
    name: store.name,
    address: store.address,
    avatar: store.avatar,
    isManuallyConnected: store.pos?.isManuallyConnected || false,
  };
};

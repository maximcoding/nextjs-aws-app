import { Content as DBContent, Social as DBSocial } from '@utils/prisma';
import { SocialContent, SocialWithCreateAt } from './validators';

export const fromDBContentToSocialContent = (
  content: DBContent
): SocialContent => ({
  id: content.id,
  remoteId: content.remoteId,
  image: content.image,
  video: content.video,
  message: content.message,
  link: content.link,
  createTime: content.createTime,
  updateTime: content.updateTime,
  socialType: content.socialType,
  socialData: {
    pageId: content.socialData?.pageId,
    igUserId: content.socialData?.igUserId,
  },
});

export const fromDBSocialToSocial = (social: DBSocial): SocialWithCreateAt => {
  return {
    id: social.id,
    accessToken: social.accessToken,
    type: social.type,
    socialData: social.socialData,
    createdAt: social.createdAt,
  };
};

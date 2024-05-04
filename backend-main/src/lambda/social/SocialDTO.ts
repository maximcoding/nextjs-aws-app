import {
  IGMediaType,
  InstagramMedia,
  PagePost as FacebookPost,
} from '@utils/facebook-client';

import { SocialType } from '@utils/prisma';

export type AddFacebookToken = {
  shortLivedAccessToken: string;
  appScopedUserId: string;
  userCognitoId: string;
  groupId?: string;
};

export type AddInstagramToken = AddFacebookToken;

export type InstagramUser = {
  id: string;
};

export type SocialContent = {
  id?: string;
  remoteId: string;
  image?: string | null;
  video?: string | null;
  message?: string | null;
  link: string;
  createTime: Date;
  updateTime: Date;
  socialType: SocialType;
  socialData: { [key: string]: unknown };
};

export const fromFacebookPostToSocialContent = (
  facebookPost: FacebookPost
): SocialContent => {
  // facebook post id is combined with `{pageId}_{postId}`
  const [pageId, postId] = facebookPost.id.split('_');
  return {
    remoteId: postId,
    message: facebookPost.message,
    link: facebookPost.permalink_url,
    image: facebookPost.attachments?.data[0]?.media?.image?.src,
    video: facebookPost.attachments?.data[0]?.media?.source,
    createTime: new Date(facebookPost.created_time),
    updateTime: new Date(facebookPost.updated_time),
    socialType: SocialType.facebook,
    socialData: {
      pageId,
    },
  };
};

export const fromInstagramMediaToSocialContent = ({
  igUserId,
  instagramMedia,
  pageId,
}: {
  instagramMedia: InstagramMedia;
  pageId: string;
  igUserId?: string;
}): SocialContent => {
  const isVideo = instagramMedia.media_type === IGMediaType.VIDEO;
  return {
    remoteId: instagramMedia.id,
    message: instagramMedia.caption,
    link: instagramMedia.permalink,
    image: isVideo ? instagramMedia.thumbnail_url : instagramMedia.media_url,
    video: isVideo ? instagramMedia.media_url : null,
    createTime: new Date(instagramMedia.timestamp),
    updateTime: new Date(instagramMedia.timestamp),
    socialType: SocialType.instagram,
    socialData: {
      pageId,
      igUserId,
    },
  };
};

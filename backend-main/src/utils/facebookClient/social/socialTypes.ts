export type FacebookResponseWithPaging = {
  paging?: {
    next?: string;
  };
};

export type GetLongLivedFacebookUserAccessTokenParams = {
  shortLivedAccessToken: string;
};

export type GetLongLivedFacebookUserAccessTokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

export type GetFacebookUserIdParams = {
  longLivedAccessToken: string;
};

export type GetFacebookUserIdResponse = {
  id: string;
};

export type GetFacebookPagesParams = {
  longLivedAccessToken: string;
  userId: string;
  limit?: number;
  withInstagramAccount?: boolean;
};

export type GetFacebookPagesResponse = {
  data: [
    {
      name: string;
      access_token: string;
      id: string;
      location?: {
        city?: string;
        country?: string;
        state?: string;
        street?: string;
      };
      instagram_business_account?: {
        id: string;
      };
      picture?: {
        data: {
          url: string;
        };
      };
    }
  ];
} & FacebookResponseWithPaging;

export type GetFacebookPageParams = {
  longLivedAccessToken: string;
  pageId: string;
  withInstagramAccount?: boolean;
};

export type GetFacebookPageResponse = {
  id: string;
  name: string;
  access_token: string;
  instagram_business_account?: {
    id: string;
  };
  picture?: {
    data: {
      url: string;
    };
  };
};

export type GrantAccessToPageAssetParams = {
  pageAccessToken: string;
  pageId: string;
};

export type GrantAccessToPageAssetResponse = {
  success: boolean;
};

export type AddAdminSystemUserToPageAssetParams = {
  pageId: string;
};

export type AddAdminSystemUserToPageAssetResponse = {
  success: boolean;
};

export type GetFacebookPagePostsParams = {
  pageId: string;
  pageAccessToken: string;
  url?: string;
};

export type Action = {
  name: string;
  link: string;
};

export enum FBMediaType {
  album = 'album',
  animated_image_autoplay = 'animated_image_autoplay',
  checkin = 'checkin',
  cover_photo = 'cover_photo',
  event = 'event',
  link = 'link',
  multiple = 'multiple',
  music = 'music',
  note = 'note',
  offer = 'offer',
  photo = 'photo',
  profile_media = 'profile_media',
  status = 'status',
  video = 'video',
  video_autoplay = 'video_autoplay',
}

export type Attachment = {
  description: string;
  media: {
    image?: {
      height: number;
      width: number;
      src: string;
    };
    source?: string;
  };
  target: {
    id: string;
    url: string;
  };
  title?: string;
  type: FBMediaType;
  url: string;
};

// source https://developers.facebook.com/docs/graph-api/reference/v15.0/page/feed#readfields
export type PagePost = {
  id: string;
  actions: Action[];
  attachments?: {
    data: Attachment[];
  };
  created_time: Date;
  full_picture: string;
  message: string;
  permalink_url: string;
  updated_time: Date;
};

export type GetFacebookPagePostsResponse = {
  data: PagePost[];
} & FacebookResponseWithPaging;

export type GetInstagramMediaParams = {
  igUserId: string;
  accessToken: string;
  url?: string;
};

export type SubscribeToPageFeedWebhookParams = {
  pageId: string;
  pageAccessToken: string;
};

export type SubscribeToPageFeedWebhookResponse = {
  success: boolean;
};

export enum IGMediaType {
  CAROUSEL_ALBUM = 'CAROUSEL_ALBUM',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
}

// source https://developers.facebook.com/docs/instagram-api/reference/ig-media/#fields
export type InstagramMedia = {
  caption?: string;
  id: string;
  media_type: IGMediaType;
  permalink: string;
  media_url?: string;
  thumbnail_url?: string;
  timestamp: string;
};

export type GetInstagramMediaResponse = {
  data: InstagramMedia[];
} & FacebookResponseWithPaging;

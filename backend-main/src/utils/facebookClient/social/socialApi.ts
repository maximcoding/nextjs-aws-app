import { HttpClient } from '@utils/http-client';
import {
  AddAdminSystemUserToPageAssetParams,
  AddAdminSystemUserToPageAssetResponse,
  FacebookClientParams,
  FacebookResponseWithPaging,
  GetFacebookPageParams,
  GetFacebookPageResponse,
  GetFacebookUserIdParams,
  GetFacebookUserIdResponse,
  GrantAccessToPageAssetParams,
  GrantAccessToPageAssetResponse,
  SubscribeToPageFeedWebhookParams,
  SubscribeToPageFeedWebhookResponse,
} from '../types';
import {
  GetFacebookPagesParams,
  GetFacebookPagesResponse,
  GetLongLivedFacebookUserAccessTokenParams,
  GetLongLivedFacebookUserAccessTokenResponse,
  GetFacebookPagePostsParams,
  GetFacebookPagePostsResponse,
  GetInstagramMediaParams,
  GetInstagramMediaResponse,
} from './socialTypes';

export * from './socialTypes';

const FACEBOOK_FIELDS = [
  'id',
  'actions',
  'attachments',
  'created_time',
  'full_picture',
  'message',
  'permalink_url',
  'updated_time',
];
const FACEBOOK_FIELDS_PARAM = FACEBOOK_FIELDS.join(',');
const FACEBOOK_POSTS_LIMIT = 15;

const INSTAGRAM_FIELDS = [
  'id',
  'thumbnail_url',
  'media_type',
  'permalink',
  'caption',
  'timestamp',
  'media_url',
];
const INSTAGRAM_FIELDS_PARAM = INSTAGRAM_FIELDS.join(',');
const INSTAGRAM_MEDIA_LIMIT = 15;

const FACEBOOK_PAGES_DEFAULT_LIMIT = 25;

export default (
  params: FacebookClientParams,
  httpClient: HttpClient,
  checkParams: () => boolean
) => {
  const getLongLivedFacebookUserAccessToken = ({
    shortLivedAccessToken,
  }: GetLongLivedFacebookUserAccessTokenParams) => {
    if (!shortLivedAccessToken || !checkParams()) {
      throw new Error(
        'Missing parameters for getLongLivedUserAccessToken method of FacebookClient'
      );
    }

    return httpClient.get<GetLongLivedFacebookUserAccessTokenResponse>(
      `https://graph.facebook.com/${params.apiVersion}/oauth/access_token?grant_type=fb_exchange_token&client_id=${params.appId}&client_secret=${params.appSecret}&fb_exchange_token=${shortLivedAccessToken}`
    );
  };

  const getFacebookUserId = ({
    longLivedAccessToken,
  }: GetFacebookUserIdParams) => {
    if (!longLivedAccessToken || !checkParams()) {
      throw new Error(
        'Missing parameters for getFacebookUserId method of FacebookClient'
      );
    }

    return httpClient.get<GetFacebookUserIdResponse>(
      `https://graph.facebook.com/${params.apiVersion}/me?fields=id&access_token=${longLivedAccessToken}`
    );
  };

  const getFacebookPages = ({
    longLivedAccessToken,
    userId,
    limit,
    withInstagramAccount,
  }: GetFacebookPagesParams) => {
    if (!longLivedAccessToken || !userId || !checkParams()) {
      throw new Error(
        'Missing parameters for getFacebookPages method of FacebookClient'
      );
    }

    const pageFields = [
      'id',
      'name',
      'access_token',
      'location',
      withInstagramAccount ? 'instagram_business_account' : null,
      'picture{url}',
    ]
      .filter((field) => field)
      .join(',');

    return httpClient.get<GetFacebookPagesResponse>(
      `https://graph.facebook.com/${userId}/accounts?fields=${pageFields}&access_token=${longLivedAccessToken}&limit=${
        limit || FACEBOOK_PAGES_DEFAULT_LIMIT
      }`
    );
  };

  const getFacebookPage = ({
    longLivedAccessToken,
    pageId,
    withInstagramAccount,
  }: GetFacebookPageParams) => {
    if (!longLivedAccessToken || !pageId || !checkParams()) {
      throw new Error(
        'Missing parameters for getFacebookPage method of FacebookClient'
      );
    }

    const pageFields = [
      'id',
      'name',
      'access_token',
      withInstagramAccount ? 'instagram_business_account' : null,
      'picture{url}',
    ]
      .filter((field) => field)
      .join(',');

    return httpClient.get<GetFacebookPageResponse>(
      `https://graph.facebook.com/${params.apiVersion}/${pageId}?fields=${pageFields}&access_token=${longLivedAccessToken}`
    );
  };

  const grantAccessToPageAsset = ({
    pageAccessToken,
    pageId,
  }: GrantAccessToPageAssetParams) => {
    if (!pageAccessToken || !pageId || !checkParams()) {
      throw new Error(
        'Missing parameters for grantAccessToPageAsset method of FacebookClient'
      );
    }

    return httpClient.post<GrantAccessToPageAssetResponse>(
      `https://graph.facebook.com/${params.apiVersion}/${pageId}/agencies?business=${params.businessManagerId}&permitted_tasks=ADVERTISE,ANALYZE,CREATE_CONTENT&access_token=${pageAccessToken}`
    );
  };

  const addAdminSystemUserToPageAsset = ({
    pageId,
  }: AddAdminSystemUserToPageAssetParams) => {
    if (!checkParams()) {
      throw new Error(
        'Missing parameters for addAdminSystemUserToPageAsset method of FacebookClient'
      );
    }

    return httpClient.post<AddAdminSystemUserToPageAssetResponse>(
      `https://graph.facebook.com/${params.apiVersion}/${pageId}/assigned_users?user=${params.adminSystemUserId}&business=${params.businessManagerId}&tasks=ADVERTISE,ANALYZE&access_token=${params.adminSystemUserToken}`
    );
  };

  const getFacebookPagePosts = ({
    pageId,
    pageAccessToken,
    url,
  }: GetFacebookPagePostsParams) => {
    if (!pageId || !pageAccessToken || !checkParams()) {
      throw new Error(
        'Missing parameters for getFacebookPagePosts method of FacebookClient'
      );
    }
    if (url) {
      return httpClient.get<GetFacebookPagePostsResponse>(url);
    }
    return httpClient.get<GetFacebookPagePostsResponse>(
      `https://graph.facebook.com/${pageId}/feed?fields=${FACEBOOK_FIELDS_PARAM}&access_token=${pageAccessToken}&limit=${FACEBOOK_POSTS_LIMIT}`
    );
  };

  const getInstagramMedia = ({
    igUserId,
    accessToken,
    url,
  }: GetInstagramMediaParams) => {
    if (!igUserId || !accessToken || !checkParams()) {
      throw new Error(
        'Missing parameters for getInstagramMedia method of FacebookClient'
      );
    }
    if (url) {
      return httpClient.get<GetInstagramMediaResponse>(url);
    }
    return httpClient.get<GetInstagramMediaResponse>(
      `https://graph.facebook.com/${igUserId}/media?fields=${INSTAGRAM_FIELDS_PARAM}&access_token=${accessToken}&limit=${INSTAGRAM_MEDIA_LIMIT}`
    );
  };

  const getPagingAllPagesData = async <
    T extends FacebookResponseWithPaging & { data: unknown[] }
  >(
    nextPage: string
  ): Promise<Array<T>> => {
    let aggregatedData = [] as T[];

    const fetchPage = async (page: string) => {
      const result = await httpClient.get<T>(page);

      aggregatedData = [...aggregatedData, result.data];

      if (!result.data.paging?.next) {
        return;
      }

      await fetchPage(result.data.paging.next);
    };

    await fetchPage(nextPage);

    return aggregatedData;
  };

  const subscribeToPageFeedWebhook = async ({
    pageId,
    pageAccessToken,
  }: SubscribeToPageFeedWebhookParams): Promise<SubscribeToPageFeedWebhookResponse> => {
    if (!pageId || !pageAccessToken || !checkParams()) {
      throw new Error(
        'Missing parameters for subscribeToPageFeedWebhook method of FacebookClient'
      );
    }
    const response = await httpClient.get<{ success: boolean }>(
      `https://graph.facebook.com/${pageId}/subscribed_apps?subscribed_fields=feed&access_token=${pageAccessToken}`
    );

    return { success: response.data.success };
  };

  return {
    getLongLivedFacebookUserAccessToken,
    getFacebookPages,
    getFacebookPagePosts,
    getInstagramMedia,
    grantAccessToPageAsset,
    addAdminSystemUserToPageAsset,
    getFacebookUserId,
    getPagingAllPagesData,
    getFacebookPage,
    subscribeToPageFeedWebhook,
  };
};

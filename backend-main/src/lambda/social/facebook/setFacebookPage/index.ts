import { Context } from 'aws-lambda';
import facebookClientFactory from '@utils/facebook-client';
import { ErrorCode, FacebookErrorCodes } from '@utils/errors';
import { SocialType } from '@utils/prisma';
import { Social } from '../../validators';
import ObjectID from 'bson-objectid';

const appId = process.env.FACEBOOK_APP_ID;
const appSecret = process.env.FACEBOOK_APP_SECRET;
const apiVersion = process.env.FACEBOOK_API_VERSION;
const marketingApiToken = process.env.FACEBOOK_MARKETING_TOKEN;
const marketingApiId = process.env.FACEBOOK_MARKETING_ID;
const businessManagerId = process.env.FACEBOOK_BUSINESS_MANAGER_ID;
const adminSystemUserToken = process.env.FACEBOOK_ADMIN_SYSTEM_USER_TOKEN;
const adminSystemUserId = process.env.FACEBOOK_ADMIN_SYSTEM_USER_ID;

const facebookClient = facebookClientFactory({
  appId,
  appSecret,
  apiVersion,
  marketingApiToken,
  marketingApiId,
  businessManagerId,
  adminSystemUserToken,
  adminSystemUserId,
});

export type SetFacebookPageEvent = {
  arguments: {
    pageId: string;
    longLivedAccessToken: string;
    userId: string;
    customIntegration: boolean;
  };
};

export const handler = async (
  event: SetFacebookPageEvent,
  context: Context
): Promise<Social | void> => {
  console.log(JSON.stringify({ event, context }));

  const getPageResponse = await facebookClient.getFacebookPage({
    longLivedAccessToken: event.arguments.longLivedAccessToken,
    pageId: event.arguments.pageId,
  });

  console.log('Get page: ', JSON.stringify(getPageResponse.data));

  const {
    access_token: pageAccessToken,
    id: pageId,
    name: pageName,
    picture,
  } = getPageResponse.data;

  // Share client page asset with our business manager
  try {
    const grantAccessToPageAssetResponse =
      await facebookClient.grantAccessToPageAsset({
        pageId,
        pageAccessToken,
      });

    console.log(
      'grantAccessToPageAssetResponse: ',
      JSON.stringify(grantAccessToPageAssetResponse.data)
    );

    // Assign our admin system user to claimed page
    const addAdminSystemUserToPageAssetResponse =
      await facebookClient.addAdminSystemUserToPageAsset({
        pageId,
      });

    console.log(
      'addAdminSystemUserToPageAssetResponse: ',
      JSON.stringify(addAdminSystemUserToPageAssetResponse.data)
    );

    return {
      id: new ObjectID().toHexString(),
      type: SocialType.facebook,
      accessToken: event.arguments.longLivedAccessToken,
      socialData: {
        pageId,
        pageToken: pageAccessToken,
        pageName,
        fbUserId: event.arguments.userId,
        avatarUrl: picture?.data?.url,
      },
    };
  } catch (error) {
    console.error('Failed to grant access to Page Asset: ', error.message);
    console.error(JSON.stringify({ error }));

    if (
      error?.response?.data?.error?.code ===
      FacebookErrorCodes.PAGE_USED_BY_ANOTHER_ACCOUNT
    ) {
      throw new Error(ErrorCode.PAGE_USED_BY_ANOTHER_ACCOUNT);
    }

    if (
      error?.response?.data?.error?.code ===
        FacebookErrorCodes.PERMISSIONS_ERROR &&
      event.arguments.customIntegration
    ) {
      throw new Error(ErrorCode.CUSTOM_INTEGRATION);
    }

    if (
      error?.response?.data?.error?.code ===
      FacebookErrorCodes.PERMISSIONS_ERROR
    ) {
      throw new Error(ErrorCode.MISSING_PERMISSIONS_TO_BUSINESS);
    }

    throw new Error(ErrorCode.CANT_ACCESS_FACEBOOK_PAGE);
  }
};

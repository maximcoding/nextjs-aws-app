import facebookClientFactory from '@utils/facebook-client';
import { Callback, Context } from 'aws-lambda';
import { Social } from '../../validators';
import { ErrorCode } from '@utils/errors';
import ObjectID from 'bson-objectid';
import { SocialType } from '@prisma/client';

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

export const handler = async (
  event: {
    arguments: { pageId: string; longLivedAccessToken: string; userId: string };
  },
  context: Context,
  callback: Callback
): Promise<Social | void> => {
  console.log(event, context);

  try {
    const getPageResponse = await facebookClient.getFacebookPage({
      longLivedAccessToken: event.arguments.longLivedAccessToken,
      pageId: event.arguments.pageId,
      withInstagramAccount: true,
    });

    console.log('Get page: ', JSON.stringify(getPageResponse.data));

    if (!getPageResponse.data.instagram_business_account?.id) {
      throw new Error(ErrorCode.MISSING_INSTAGRAM_ACCOUNT);
    }

    const {
      access_token: pageAccessToken,
      id: pageId,
      name: pageName,
      instagram_business_account: { id: instagramAccountId },
    } = getPageResponse.data;

    return {
      id: new ObjectID().toHexString(),
      type: SocialType.instagram,
      accessToken: event.arguments.longLivedAccessToken,
      socialData: {
        pageId,
        pageToken: pageAccessToken,
        pageName,
        fbUserId: event.arguments.userId,
        igUserId: instagramAccountId,
      },
    };
  } catch (error) {
    console.log('Setting Instagram page failed with an error: ', error.message);
    callback(error, null);
  }
};

import facebookClientFactory from '@utils/facebook-client';
import { Callback, Context } from 'aws-lambda';
import { ConnectToInstagram, Social } from '../../validators';
import ObjectID from 'bson-objectid';
import { SocialType } from '@prisma/client';
import { ErrorCode } from '@utils/errors';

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
    arguments: ConnectToInstagram;
  },
  context: Context,
  callback: Callback
): Promise<Social | void> => {
  console.log(event, context);

  try {
    const { shortLivedAccessToken, userId } = ConnectToInstagram.parse(
      event.arguments
    );

    const getLongLivedAccessTokenResponse =
      await facebookClient.getLongLivedFacebookUserAccessToken({
        shortLivedAccessToken,
      });

    console.log(
      'Get long lived access token: ',
      JSON.stringify(getLongLivedAccessTokenResponse.data)
    );

    const longLivedAccessToken =
      getLongLivedAccessTokenResponse.data.access_token;

    const getPagesResponse = await facebookClient.getFacebookPages({
      longLivedAccessToken,
      userId,
      withInstagramAccount: true,
    });

    console.log('Get pages: ', JSON.stringify(getPagesResponse.data));

    const pagesWithInstagram = getPagesResponse.data.data.filter(
      (page) => page.instagram_business_account?.id
    );

    // No pages with instagram account - return error
    if (!pagesWithInstagram.length) {
      throw new Error(ErrorCode.MISSING_FACEBOOK_PAGE_WITH_INSTAGRAM_ACCOUNT);
    }

    // Multiple pages - return
    if (pagesWithInstagram.length > 1) {
      console.log(
        'Received multiple pages - returning from the connection process'
      );

      return {
        id: new ObjectID().toHexString(),
        type: SocialType.instagram,
        accessToken: longLivedAccessToken,
        socialData: {
          fbUserId: userId,
        },
      };
    }

    // Single page - use it to connect
    const [singlePage] = pagesWithInstagram;
    const {
      access_token: pageAccessToken,
      id: pageId,
      name: pageName,
      instagram_business_account: instagramAccount,
    } = singlePage;

    if (!instagramAccount?.id) {
      throw new Error(ErrorCode.MISSING_INSTAGRAM_ACCOUNT);
    }

    const instagramBusinessId = instagramAccount.id;

    return {
      id: new ObjectID().toHexString(),
      type: SocialType.instagram,
      accessToken: longLivedAccessToken,
      socialData: {
        pageId,
        pageToken: pageAccessToken,
        fbUserId: userId,
        igUserId: instagramBusinessId,
        pageName,
      },
    };
  } catch (error) {
    console.log(error);
    if (error?.response?.data) {
      console.log(JSON.stringify(error?.response?.data));
    }
    callback(error, event);
  }
};

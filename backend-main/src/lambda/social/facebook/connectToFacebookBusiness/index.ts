import facebookClientFactory from '@utils/facebook-client';
import { Callback, Context } from 'aws-lambda';
import { ConnectToFacebookBusiness, Social } from '../../validators';
import ObjectID from 'bson-objectid';
import { SocialType } from '@prisma/client';
import { ErrorCode, FacebookErrorCodes } from '@utils/errors';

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
    arguments: ConnectToFacebookBusiness;
  },
  context: Context,
  callback: Callback
): Promise<Social | void> => {
  console.log(event, context);

  try {
    const { shortLivedAccessToken, userId } = ConnectToFacebookBusiness.parse(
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
    });

    console.log('Get pages: ', JSON.stringify(getPagesResponse.data));

    // No pages - return error
    if (!getPagesResponse.data.data.length) {
      throw new Error(ErrorCode.MISSING_FACEBOOK_PAGE);
    }

    // Consistent flow - always return to page selection, even if only one page
    console.log(
      'Received multiple pages - returning from the connection process'
    );

    return {
      id: new ObjectID().toHexString(),
      type: SocialType.facebook,
      accessToken: longLivedAccessToken,
      socialData: {
        fbUserId: userId,
      },
    };
  } catch (error) {
    console.log(error);
    if (error?.response?.data) {
      console.log(JSON.stringify(error?.response?.data));
    }
    if (
      error?.response?.data?.error?.code ===
      FacebookErrorCodes.PAGE_USED_BY_ANOTHER_ACCOUNT
    ) {
      callback(Error(ErrorCode.PAGE_USED_BY_ANOTHER_ACCOUNT));
    }
    callback(error, event);
  }
};

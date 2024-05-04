import { Context, Callback } from 'aws-lambda';
import facebookClientFactory from '@utils/facebook-client';
import { GetInstagramMedia } from '../../validators';
import { fromInstagramMediaToSocialContent } from '../../SocialDTO';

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
    arguments: GetInstagramMedia;
  },
  context: Context,
  callback: Callback
) => {
  console.log(event, context);

  try {
    GetInstagramMedia.parse(event.arguments);

    const result = await facebookClient.getInstagramMedia({
      igUserId: event.arguments.igUserId,
      accessToken: event.arguments.accessToken,
      url: event.arguments.url,
    });

    return {
      content: result.data.data.map((media) =>
        fromInstagramMediaToSocialContent({
          instagramMedia: media,
          pageId: event.arguments.pageId,
          igUserId: event.arguments.igUserId,
        })
      ),
      url: result.data.paging?.next ?? '',
    };
  } catch (err) {
    console.log('Failed to get Instagram Media: ', err.message);
    callback(err, event);
    return;
  }
};

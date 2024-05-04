import { Context, Callback } from 'aws-lambda';
import facebookClientFactory, {
  GetFacebookPagePostsResponse,
} from '@utils/facebook-client';
import { GetFacebookPagePosts } from '../../validators';
import { fromFacebookPostToSocialContent } from '../../SocialDTO';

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
    arguments: GetFacebookPagePosts;
  },
  context: Context,
  callback: Callback
) => {
  console.log(event, context);

  let facebookResponse: { data: GetFacebookPagePostsResponse } | null = null;
  try {
    GetFacebookPagePosts.parse(event.arguments);

    facebookResponse = await facebookClient.getFacebookPagePosts({
      pageId: event.arguments.pageId,
      pageAccessToken: event.arguments.pageAccessToken,
      url: event.arguments.url,
    });

    return {
      content: facebookResponse.data.data.map(fromFacebookPostToSocialContent),
      url: facebookResponse.data.paging?.next ?? '',
    };
  } catch (err) {
    console.log('Failed to get Facebook Page Posts: ', err.message);
    console.log('Facebook response: ', JSON.stringify(facebookResponse));
    callback(err, event);
    return;
  }
};

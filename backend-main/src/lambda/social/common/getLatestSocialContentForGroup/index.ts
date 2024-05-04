import { Context, Callback } from 'aws-lambda';
import { Social, SocialContent } from '../../validators';
import { Group } from '../../../group/validators';
import facebookClientFactory from '@utils/facebook-client';
import {
  fromFacebookPostToSocialContent,
  fromInstagramMediaToSocialContent,
} from '../../SocialDTO';
import { rateContent } from '../../utils/rateSocialContent';
import { orderSocialContent } from '../../utils/orderSocialContent';

const appId = process.env.FACEBOOK_APP_ID;
const appSecret = process.env.FACEBOOK_APP_SECRET;
const apiVersion = process.env.FACEBOOK_API_VERSION;
const marketingApiToken = process.env.FACEBOOK_MARKETING_TOKEN;
const marketingApiId = process.env.FACEBOOK_MARKETING_ID;
const businessManagerId = process.env.FACEBOOK_BUSINESS_MANAGER_ID;
const adminSystemUserToken = process.env.FACEBOOK_ADMIN_SYSTEM_USER_TOKEN;
const adminSystemUserId = process.env.FACEBOOK_ADMIN_SYSTEM_USER_ID;

const DEFAULT_LIMIT = 5;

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

const getFacebookContent = async (
  social?: Social
): Promise<SocialContent[]> => {
  if (social && social.socialData?.pageId && social.socialData?.pageToken) {
    const result = await facebookClient.getFacebookPagePosts({
      pageId: social.socialData.pageId,
      pageAccessToken: social.socialData.pageToken,
    });
    return result.data.data.map(fromFacebookPostToSocialContent);
  }
  return [];
};

const getInstagramContent = async (
  social?: Social
): Promise<SocialContent[]> => {
  const pageId = social?.socialData?.pageId;
  if (social && social.socialData?.igUserId && social.accessToken && pageId) {
    const result = await facebookClient.getInstagramMedia({
      igUserId: social.socialData?.igUserId,
      accessToken: social.accessToken,
    });
    const igUserId = social.socialData?.igUserId;
    return result.data.data.map((content) =>
      fromInstagramMediaToSocialContent({
        instagramMedia: content,
        pageId,
        igUserId,
      })
    );
  }
  return [];
};

export const handler = async (
  event: {
    arguments: {
      group: Group;
      limit?: number;
    };
  },
  context: Context,
  callback: Callback
): Promise<SocialContent[] | void> => {
  console.log(event, context);

  try {
    const group = Group.parse(event.arguments.group);

    const limit = event.arguments.limit || DEFAULT_LIMIT;

    const facebookSocial = group.socials.find(
      ({ type }) => type === 'facebook'
    );
    const instagramSocial = group.socials.find(
      ({ type }) => type === 'instagram'
    );

    const [facebookContent, igContent] = await Promise.all([
      getFacebookContent(facebookSocial),
      getInstagramContent(instagramSocial),
    ]);
    console.log(limit);

    return orderSocialContent(
      rateContent([...facebookContent, ...igContent])
    ).slice(0, limit);
  } catch (error) {
    console.log('Failed to get latest social content: ', error.message);
    callback(error, event);
    return;
  }
};

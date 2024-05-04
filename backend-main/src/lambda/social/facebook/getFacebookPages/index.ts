import facebookClientFactory, {
  GetFacebookPagesResponse,
} from '@utils/facebook-client';
import { Social, SocialPage } from '../../validators';
import { Callback, Context } from 'aws-lambda';

// TODO: Better handle passing envs to facebook client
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
    arguments: {
      social: Social;
      withInstagram?: boolean;
    };
  },
  context: Context,
  callback: Callback
): Promise<Array<SocialPage> | void> => {
  console.log(event, context);

  try {
    const social = Social.parse(event.arguments.social);
    const { withInstagram = false } = event.arguments;

    let userId = social.socialData?.fbUserId;

    if (!userId) {
      const getFacebookUserIdResponse = await facebookClient.getFacebookUserId({
        longLivedAccessToken: social.accessToken,
      });

      console.log(
        'Facebook user id not in social - fetching: ',
        JSON.stringify(getFacebookUserIdResponse.data)
      );

      userId = getFacebookUserIdResponse.data.id;
    }

    const getFacebookPagesResponse = await facebookClient.getFacebookPages({
      longLivedAccessToken: social.accessToken,
      userId,
      limit: 100,
      withInstagramAccount: withInstagram,
    });

    console.log(
      'Get facebook pages: ',
      JSON.stringify(getFacebookPagesResponse.data)
    );

    let facebookPages = [...getFacebookPagesResponse.data.data];

    if (getFacebookPagesResponse.data.paging?.next) {
      const remainingPagesResponse =
        await facebookClient.getPagingAllPagesData<GetFacebookPagesResponse>(
          getFacebookPagesResponse.data.paging.next
        );

      const remainingPages = remainingPagesResponse
        .map((nextPages) => nextPages.data)
        .flat();

      facebookPages = [...facebookPages, ...remainingPages];

      console.log(
        'Facebook pages with pagination results: ',
        JSON.stringify(facebookPages)
      );
    }

    return facebookPages
      .filter((page) =>
        withInstagram ? page.instagram_business_account?.id : true
      )
      .map((page) => ({
        pageId: page.id,
        pageName: page.name,
        address: page.location,
      }));
  } catch (error) {
    console.log('Getting facebook pages failed with an error: ', error);
    if (error?.response?.data) {
      console.log(JSON.stringify(error?.response?.data));
    }
    callback(error, event);
  }
};

import { Callback, Context } from 'aws-lambda';
import facebookClientFactory from '@utils/facebook-client';
import { Campaign } from '../../validators';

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

type ExtendAdSetsEvent = {
  arguments: {
    campaign: Campaign;
  };
};

export const handler = async (
  event: ExtendAdSetsEvent,
  context: Context,
  callback: Callback
): Promise<void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const campaign = Campaign.parse(event.arguments?.campaign);

    if (!campaign.remoteId) {
      throw new Error('Uninitialized facebook campaign! Missing remote id');
    }

    if (!campaign.adSets || campaign.adSets.length === 0) {
      throw new Error('Campaign is missing ad sets!');
    }

    const adSetIds = campaign.adSets
      .map(({ remoteId }) => remoteId)
      .filter((adSetRemoteId): adSetRemoteId is string =>
        Boolean(adSetRemoteId)
      );

    const responses = await facebookClient.extendAdSets({
      adSetIds,
      campaignLengthInDays: 30,
    });

    console.log('Extend Ad Sets responses: ', JSON.stringify(responses));
  } catch (error) {
    console.error('Failed to extend ad sets: ', error.message);
    if (error.response) {
      console.error(JSON.stringify({ error: error.response }));
    }

    callback(error, null);
  }
};

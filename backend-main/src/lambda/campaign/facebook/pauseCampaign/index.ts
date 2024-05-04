import { Context, Callback } from 'aws-lambda';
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

export type PauseCampaignEvent = {
  arguments: {
    campaign: Campaign;
  };
};

export const handler = async (
  event: PauseCampaignEvent,
  context: Context,
  callback: Callback
): Promise<boolean | undefined> => {
  console.log(event, context);

  try {
    const campaign = Campaign.parse(event.arguments?.campaign);
    if (!campaign.remoteId) {
      throw new Error('Uninitialized facebook campaign! Missing remote id');
    }

    if (!campaign.adSets || campaign.adSets.length === 0) {
      throw new Error('Campaign is missing ad sets!');
    }

    await facebookClient.pauseCampaign({
      campaignId: campaign.remoteId,
    });

    const adSetIds = campaign.adSets.map(({ remoteId }) => remoteId);

    const responses = await facebookClient.pauseAdSets({
      adSetIds,
    });
    console.log('Pause AdSets response: ', JSON.stringify(responses));

    return true;
  } catch (err) {
    console.log('Failed to pause campaign in facebook: ', err.message);
    callback(err, event);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    return;
  }
};

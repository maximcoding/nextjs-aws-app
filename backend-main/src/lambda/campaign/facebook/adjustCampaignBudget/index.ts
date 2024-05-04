import { Context, Callback } from 'aws-lambda';
import facebookClientFactory from '@utils/facebook-client';
import { Campaign } from '../../validators';
import { calculateBudget } from '@utils/campaign-helpers';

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

export type AdjustCampaignBudgetEvent = {
  arguments: {
    campaign: Campaign;
    budget: string;
    serviceFee: string;
  };
};

export const handler = async (
  event: AdjustCampaignBudgetEvent,
  context: Context,
  callback: Callback
): Promise<boolean | undefined> => {
  console.log(event, context);

  try {
    const campaign = Campaign.parse(event.arguments?.campaign);
    if (!campaign.remoteId) {
      throw new Error('Uninitialized facebook campaign! Missing remote id');
    }

    if (!event.arguments?.budget || !event.arguments.serviceFee) {
      throw new Error(
        `Missing budget and serviceFee: ${JSON.stringify(event.arguments)}`
      );
    }
    const { budget, serviceFee } = event.arguments;

    const { dailyBudget } = calculateBudget({
      budget: parseInt(budget),
      serviceFee: parseInt(serviceFee),
    });

    const result = await facebookClient.updateCampaignBudget({
      campaignId: campaign.remoteId,
      dailyBudget: dailyBudget.toString(),
    });

    return result.success;
  } catch (err) {
    console.log('Failed to adjust campaign budget in facebook: ', err.message);
    callback(err, event);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    return;
  }
};

import { Context, Callback } from 'aws-lambda';
import facebookClientFactory, { CampaignStatus } from '@utils/facebook-client';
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

export type CreateCampaignEvent = {
  arguments: {
    campaign: Campaign;
    budget: string;
    serviceFee: string;
  };
};

export const handler = async (
  event: CreateCampaignEvent,
  context: Context,
  callback: Callback
): Promise<string | undefined> => {
  console.log(event, context);
  try {
    const campaign = Campaign.parse(event?.arguments?.campaign);

    const budgetValue = Number(event?.arguments?.budget);
    const serviceFee = Number(event?.arguments?.serviceFee);

    if (Number.isNaN(budgetValue) || Number.isNaN(serviceFee)) {
      throw new Error(
        `Missing budget or service fee! Budget: ${budgetValue}, ServiceFee: ${serviceFee}`
      );
    }

    const { dailyBudget } = calculateBudget({
      budget: budgetValue,
      serviceFee,
    });

    console.log('Daily budget: ', dailyBudget);

    const createCampaignResult = await facebookClient.createCampaign({
      name: campaign.name,
      dailyBudget,
      status: CampaignStatus.PAUSED,
    });

    if (!createCampaignResult.data.id) {
      console.log({
        createCampaignResult: JSON.stringify(createCampaignResult),
      });
      throw new Error('Creating FB campaing failed!');
    }
    return createCampaignResult.data.id;
  } catch (err) {
    console.log('Failed to create campaign in facebook: ', err.message);
    callback(err, event);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    return;
  }
};

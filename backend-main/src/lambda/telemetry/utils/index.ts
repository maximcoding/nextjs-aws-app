import httpClient from '@utils/http-client';
import { getClient } from '@utils/ssm-provider';
import { TelemetryClient } from './types';
export * from './types';

import type {
  CampaignCreated,
  ContentSelected,
  CreateUser,
  ManualConnect,
  PageSelected,
  SubscriptionCreated,
} from '../validators';

type ZapierUrl = {
  CREATE_USER: string;
  PAGE_SELECTED: string;
  CONTENT_SELECTED: string;
  MANUAL_CONNECT: string;
  CAMPAIGN_CREATED: string;
  SUBSCRIPTION_CREATED: string;
};

const getUrl = async (type: keyof ZapierUrl) => {
  const ssm = getClient();
  const obj = await ssm.getSecret<ZapierUrl>('zapier-urls', true);
  if (typeof obj === 'string' || !obj) {
    throw new Error('Wrong type');
  }
  return obj?.[type];
};

const template = async <T>(
  body: T,
  key: keyof ZapierUrl,
  customUrls?: ZapierUrl
) => {
  try {
    const url = customUrls ? customUrls[key] : await getUrl(key);

    console.log('SENDING DATA TO ZAPIER', { body: JSON.stringify(body) });

    await httpClient.post(url, body, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });
  } catch (error) {
    console.log('CANNOT SEND DATA TO ZAPIER', { err: JSON.stringify(error) });
  }
};

const createUser = async (body: CreateUser) => {
  return template(body, 'CREATE_USER');
};

const pageSelected = async (body: PageSelected) => {
  return template(body, 'PAGE_SELECTED');
};

const contentSelected = async (body: ContentSelected) => {
  return template(body, 'CONTENT_SELECTED');
};
const manualConnect = async (body: ManualConnect) => {
  return template(body, 'MANUAL_CONNECT');
};
const campaignCreated = async (body: CampaignCreated) => {
  return template(body, 'CAMPAIGN_CREATED');
};
const subscriptionCreated = async (body: SubscriptionCreated) => {
  return template(body, 'SUBSCRIPTION_CREATED');
};

export default {
  createUser,
  pageSelected,
  contentSelected,
  manualConnect,
  campaignCreated,
  subscriptionCreated,
} as TelemetryClient;

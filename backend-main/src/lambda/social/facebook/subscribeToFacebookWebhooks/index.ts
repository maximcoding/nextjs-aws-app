import { Context } from 'aws-lambda';
import { z } from 'zod';
import facebookClientFactory from '@utils/facebook-client';
import { ErrorCode } from '@utils/errors';

const SubscribeToFacebookWebhooksEvent = z.object({
  arguments: z.object({
    pageId: z.string().min(1),
    pageAccessToken: z.string().min(1),
  }),
});

type SubscribeToFacebookWebhooksEvent = z.infer<
  typeof SubscribeToFacebookWebhooksEvent
>;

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

/**
 * Subscribe to facebook webhooks
 *
 * Pages:
 * src: https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-pages
 */
export const handler = async (
  event: SubscribeToFacebookWebhooksEvent,
  context: Context
): Promise<boolean> => {
  console.log(event, context);

  try {
    console.log('event', JSON.stringify(event));

    const payload = SubscribeToFacebookWebhooksEvent.parse(event);

    const result = await facebookClient.subscribeToPageFeedWebhook({
      pageId: payload.arguments.pageId,
      pageAccessToken: payload.arguments.pageAccessToken,
    });

    return result.success;
  } catch (err) {
    console.log(err);
    throw new Error(ErrorCode.FAILED_TO_SUBSCRIBE_TO_FACEBOOK_WEBHOOK);
  }
};

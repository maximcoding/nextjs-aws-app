import { Context, Callback } from 'aws-lambda';
import StripeClient from '@utils/stripe-client';
import { UpdateSubscription } from '../validators';
import { ErrorCode } from '@utils/errors';

const accessToken = process.env.STRIPE_ACCESS_TOKEN;

const stripe = StripeClient({
  accessToken,
});

export type UpdateSubscriptionEvent = {
  arguments: UpdateSubscription;
};

export const handler = async (
  event: UpdateSubscriptionEvent,
  context: Context,
  callback: Callback
): Promise<boolean | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const { priceId, campaign } = UpdateSubscription.parse(event?.arguments);

    if (!campaign.paymentId) {
      throw new Error(ErrorCode.CAMPAIGN_NO_PAYMENT_SETUP);
    }
    try {
      const result = await stripe.updateSubscriptionPrice({
        subscriptionId: campaign.paymentId,
        newPriceId: priceId,
      });

      return result.success;
    } catch (err) {
      throw new Error(ErrorCode.STRIPE_FAILED_TO_UPDATE_SUBSCRIPTION);
    }
  } catch (err) {
    console.log('Failed to create subscription: ', err.message);
    callback(err, event);
    return;
  }
};

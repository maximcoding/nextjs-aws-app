import { Context, Callback } from 'aws-lambda';
import StripeClient from '@utils/stripe-client';

const accessToken = process.env.STRIPE_ACCESS_TOKEN;

const stripe = StripeClient({
  accessToken,
});

export type CancelSubscriptionEvent = {
  subscriptionId: {
    Payload: string;
  };
};

export const handler = async (
  event: CancelSubscriptionEvent,
  context: Context,
  callback: Callback
): Promise<boolean | undefined> => {
  console.log(JSON.stringify(event), context);
  try {
    if (!event.subscriptionId?.Payload) {
      throw new Error('Missing subscription id');
    }
    await stripe.cancelSubscription({
      subscriptionId: event.subscriptionId.Payload,
    });

    return true;
  } catch (err) {
    console.log('Failed to cancel subscription: ', err.message);
    callback(err, event);
    return;
  }
};

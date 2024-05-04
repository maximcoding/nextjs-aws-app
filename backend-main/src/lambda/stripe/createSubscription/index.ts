import { Context, Callback } from 'aws-lambda';
import StripeClient from '@utils/stripe-client';
import { CreateSubscription, StripeSubscription } from '../validators';

const accessToken = process.env.STRIPE_ACCESS_TOKEN;
const defaultProductId = process.env.STRIPE_CAMPAIGN_PRODUCT_ID;

const stripe = StripeClient({
  accessToken,
});

export type CreateSubscriptionEvent = {
  arguments: CreateSubscription;
};

export const handler = async (
  event: CreateSubscriptionEvent,
  context: Context,
  callback: Callback
): Promise<StripeSubscription | void> => {
  console.log(JSON.stringify(event), context);

  try {
    if (!defaultProductId) {
      throw new Error('Missing default stripe product ID');
    }

    const { customerId, priceId, paymentMethodId } = CreateSubscription.parse(
      event?.arguments
    );

    const { subscriptionId, invoiceId } = await stripe.createSubscription({
      customerId,
      priceId,
      paymentMethod: paymentMethodId,
    });

    if (!invoiceId) {
      throw new Error('Missing invoice id');
    }

    const { paymentIntentId } = await stripe.getInvoice({
      invoiceId,
    });

    if (!paymentIntentId) {
      throw new Error('Missing payment intent id');
    }

    const { clientSecret } = await stripe.getPaymentIntent({ paymentIntentId });

    return {
      subscriptionId,
      clientSecret,
    };
  } catch (err) {
    console.log('Failed to create subscription: ', err.message);
    callback(err, event);
    return;
  }
};

import { Context, Callback } from 'aws-lambda';
import StripeClient from '@utils/stripe-client';
import { StripeSetupIntent } from '../validators';
import { User } from '../../user/validators';

const accessToken = process.env.STRIPE_ACCESS_TOKEN;
const defaultProductId = process.env.STRIPE_CAMPAIGN_PRODUCT_ID;

const stripe = StripeClient({
  accessToken,
});

export type CreateSetupIntentEvent = {
  user: {
    Payload: User;
  };
};

export const handler = async (
  event: CreateSetupIntentEvent,
  context: Context,
  callback: Callback
): Promise<StripeSetupIntent | undefined> => {
  console.log(JSON.stringify(event), context);
  try {
    if (!defaultProductId) {
      throw new Error('Missing default stripe product ID');
    }

    User.parse(event?.user?.Payload);

    const user = event.user.Payload;

    if (!user.stripeId) {
      throw new Error(`User has no stripe id set up (userId = "${user.id}")`);
    }

    const { key: ephemeralKey } = await stripe.createEphemeralKey({
      customerId: user.stripeId,
    });

    const { key: setupIntentKey } = await stripe.setupIntent({
      customerId: user.stripeId,
    });

    return {
      ephemeralKey,
      setupIntentKey,
      customerId: user.stripeId,
    };
  } catch (err) {
    console.log('Failed to create setup intent: ', err.message);
    callback(err, event);
    return;
  }
};

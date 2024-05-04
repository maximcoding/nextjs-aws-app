import { Context, Callback } from 'aws-lambda';
import StripeClient from '@utils/stripe-client';
import { UpdateUser, User } from '../../user/validators';

const accessToken = process.env.STRIPE_ACCESS_TOKEN;
const defaultProductId = process.env.STRIPE_CAMPAIGN_PRODUCT_ID;

const stripe = StripeClient({
  accessToken,
});

export const handler = async (
  event: {
    user: {
      Payload: User;
    };
  },
  context: Context,
  callback: Callback
): Promise<UpdateUser | undefined> => {
  console.log(JSON.stringify(event), context);
  try {
    if (!defaultProductId) {
      throw new Error('Missign default stripe product ID');
    }

    User.parse(event.user.Payload);

    const user = event.user.Payload;

    const customer = await stripe.createCustomer({
      email: user.email,
      name:
        user.firstName && user.lastName
          ? `${user.firstName} ${user.lastName}`
          : `User ${user.id}`,
    });

    return {
      stripeId: customer.id,
    };
  } catch (err) {
    console.log('Failed to create customer: ', err.message);
    callback(err, event);
    return;
  }
};

import { Context, Callback } from 'aws-lambda';
import StripeClient from '@utils/stripe-client';
import { GraphQLEvent } from '../../types';
import { PaymentMethod } from '../validators';

type GetPaymentMethodsEvent = GraphQLEvent<{ stripeId: string }>;

const accessToken = process.env.STRIPE_ACCESS_TOKEN;

const stripe = StripeClient({
  accessToken,
});

export const handler = async (
  event: GetPaymentMethodsEvent,
  context: Context,
  callback: Callback
): Promise<Array<PaymentMethod> | void> => {
  console.log(event, context);

  try {
    if (!event.arguments.stripeId) {
      throw new Error('Missing stripe id');
    }

    const paymentMethods = await stripe.getPaymentMethods({
      customerId: event.arguments.stripeId,
    });

    paymentMethods.forEach((paymentMethod) => {
      PaymentMethod.parse(paymentMethod);
    });

    return paymentMethods;
  } catch (err) {
    console.log('Failed to find payment methods: ', err.message);
    callback(err, event);
  }
};

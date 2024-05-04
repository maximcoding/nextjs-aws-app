import { Context, Callback } from 'aws-lambda';
import StripeClient from '@utils/stripe-client';
import {
  getClient as getSSMProviderClient,
  SsmProvider,
} from '@utils/ssm-provider';
import { BudgetOption } from '../validators';

export interface GetBudgetOptionEvent {
  arguments: {
    priceId: string;
  };
}

export const handler = async (
  event: GetBudgetOptionEvent,
  context: Context,
  callback: Callback,
  ssmProvider?: SsmProvider
): Promise<BudgetOption | void> => {
  console.log(event, context);

  try {
    const provider = getSSMProviderClient(ssmProvider);
    const serviceFee = await provider.getProperty<string>('service-fee');

    const stripeAccess = await provider.getSecret<{
      accessToken: string;
      campaignProductId: string;
    }>('stripeAccess', true);

    if (!stripeAccess || typeof stripeAccess === 'string') {
      throw new Error('Missing stripe access in store parameters');
    }

    const stripe = StripeClient({
      accessToken: stripeAccess.accessToken,
    });

    if (!stripeAccess.campaignProductId) {
      throw new Error('Missing default stripe product ID');
    }

    if (!serviceFee) {
      throw new Error('Missing service fee');
    }

    if (!event.arguments?.priceId) {
      throw new Error('Missing price id');
    }

    const { id, value } = await stripe.getPrice({
      priceId: event.arguments?.priceId,
    });

    if (!id || !value) {
      throw new Error('Missing stripe price');
    }

    return {
      id,
      value,
      serviceFee,
    };
  } catch (err) {
    console.log('Failed to find budgets: ', err.message);
    callback(err, event);
  }
};

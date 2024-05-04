import { Context, Callback } from 'aws-lambda';
import StripeClient from '@utils/stripe-client';
import { getClient as getSSMProviderClient } from '@utils/ssm-provider';
import { BudgetOptions, Pricing } from '../validators';
import { GraphQLEvent } from '../../types';

type GetBudgetOptionsEvent = GraphQLEvent<void>;

export const handler = async (
  event: GetBudgetOptionsEvent,
  context: Context,
  callback: Callback
): Promise<BudgetOptions | void> => {
  console.log(event, context);

  try {
    const ssmProvider = getSSMProviderClient();
    const serviceFee = await ssmProvider.getProperty<string>('service-fee');

    const stripeAccess = await ssmProvider.getSecret<{
      accessToken: string;
      campaignProductId: string;
    }>('stripeAccess', true);

    if (!stripeAccess || typeof stripeAccess === 'string') {
      throw new Error('Missing stripe access in store parameters');
    }

    if (!serviceFee || !Number(serviceFee)) {
      throw new Error('Service fee is missing or is an invalid number');
    }

    const stripe = StripeClient({
      accessToken: stripeAccess.accessToken,
    });

    const prices = await stripe.getPrices(stripeAccess.campaignProductId);
    const pricingOptions = prices.data
      .filter(({ unit_amount, active }) => active && !!unit_amount)
      .map(
        (price) =>
          ({
            value: price.unit_amount?.toString(),
            id: price.id,
          } as Pricing)
      );

    return {
      serviceFee,
      pricingOptions,
    };
  } catch (err) {
    console.log('Failed to find budgets: ', err.message);
    callback(err, event);
  }
};

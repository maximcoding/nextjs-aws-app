import { Callback, Context } from 'aws-lambda';
import { CloverClient, getClient } from '/opt/nodejs/cloverClient';
import { GetCloverOrder } from '../validators';
import { CreateOrder } from '../../../order/validators';
import { fromCloverOrderToCreateOrder } from '../mappers';

type GetOrderEvent = {
  arguments?: GetCloverOrder;
};

export const handler = async (
  event: GetOrderEvent | undefined,
  context: Context,
  callback: Callback,
  cloverClient?: CloverClient
): Promise<{
  createOrder: CreateOrder;
  remoteConsumerId?: string | null;
} | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { id, merchantId, longLivedAccessToken, storeId, storeCurrency } =
      GetCloverOrder.parse(event?.arguments);

    const clover = await getClient(cloverClient);

    const result = await clover.getOrder(id, merchantId, longLivedAccessToken);

    if (!result) {
      throw new Error('Failed to get Clover order');
    }

    const remoteConsumerId = result.customers?.elements[0]?.id || null;

    return {
      createOrder: fromCloverOrderToCreateOrder(result, storeId, storeCurrency),
      remoteConsumerId,
    };
  } catch (error) {
    console.log('Getting Clover order failed with an error: ', error.message);
    callback(error, null);
  }
};

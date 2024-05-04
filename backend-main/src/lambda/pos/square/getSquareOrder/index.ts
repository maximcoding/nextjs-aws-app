import { Callback, Context } from 'aws-lambda';
import { fromSquareOrderToCreateOrder } from '../mappers';
import { GetSquareOrder } from '../validators';
import { CreateOrder } from '../../../order/validators';
import { getSquareClient } from '@utils/square-client';

export type GetSquareOrderEvent = {
  arguments: GetSquareOrder;
};

export const handler = async (
  event: GetSquareOrderEvent | undefined,
  context: Context,
  callback: Callback
): Promise<{
  createOrder: CreateOrder;
  remoteConsumerId?: string | null;
} | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const squareClient = await getSquareClient();
    const { remoteOrderId, squareAccessToken, storeId, storeCurrency } =
      GetSquareOrder.parse(event?.arguments);

    const result = await squareClient.getOrder({
      customerAccessToken: squareAccessToken,
      remoteOrderId,
    });

    if (result.errors && result.errors.length > 0) {
      console.log('Square errors: ', JSON.stringify(result.errors));
      throw new Error('Received errors from Square');
    }

    if (!result.order) {
      throw new Error('Result from Square missing order');
    }

    const remoteConsumerIdFromTenders =
      result.order.tenders?.find((tender) => tender?.customerId)?.customerId ||
      null;

    return {
      createOrder: fromSquareOrderToCreateOrder(
        result.order,
        storeId,
        storeCurrency
      ),
      remoteConsumerId: result.order.customerId || remoteConsumerIdFromTenders,
    };
  } catch (error) {
    console.error('Getting Square order failed with an error: ', error.message);

    callback(error, event);
  }
};

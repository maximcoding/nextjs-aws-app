import { Callback, Context } from 'aws-lambda';
import { fromSquareOrderToCreateOrder } from '../mappers';
import { CreateOrderWithConsumer } from '../../../order/validators';
import { GetSquareOrders } from '../validators';
import { Paginated } from '../../../types';
import { getSquareClient } from '@utils/square-client';

export type GetSquareOrdersEvent = {
  arguments: GetSquareOrders;
};

export const handler = async (
  event: GetSquareOrdersEvent,
  context: Context,
  callback: Callback
): Promise<Paginated<CreateOrderWithConsumer> | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const squareClient = await getSquareClient();
    const {
      squareAccessToken,
      squareLocationId,
      storeId,
      storeCurrency,
      cursor,
      limit,
    } = GetSquareOrders.parse(event.arguments);

    const appliedLimit = limit || 100;

    const result = await squareClient.getOrders({
      customerAccessToken: squareAccessToken,
      locationId: squareLocationId,
      ...(cursor && typeof cursor === 'string' ? { cursor } : {}),
      limit: appliedLimit,
    });

    if (result.errors && result.errors.length > 0) {
      console.log('Errors: ', JSON.stringify(result.errors));
      throw new Error('Failed to get square orders');
    }

    if (!result.orders) {
      console.log('Error: failed to retrieve orders');
      throw new Error('Failed to get square orders');
    }

    return {
      elements: result.orders
        .map((order): CreateOrderWithConsumer | null => {
          const mappedOrder = fromSquareOrderToCreateOrder(
            order,
            storeId,
            storeCurrency,
            {
              omitLineItems: true,
            }
          );

          const remoteConsumerIdFromTenders =
            order.tenders?.find((tender) => tender?.customerId)?.customerId ||
            null;

          return {
            ...mappedOrder,
            consumerRemoteId: order.customerId || remoteConsumerIdFromTenders,
          };
        })
        .filter((order): order is CreateOrderWithConsumer => Boolean(order)),
      cursor: result.cursor || false,
      limit: appliedLimit,
    };
  } catch (error) {
    callback(error, event);
  }
};

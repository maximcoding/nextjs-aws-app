import { Callback, Context } from 'aws-lambda';
import { z } from 'zod';
import { extendCreateOrderWithId } from '@utils/order-helpers';
import {
  CreateOrderWithConsumer,
  CreateOrderWithId,
  Order,
} from '../validators';

export type ExtendCreateOrderWithIdEvent = {
  arguments: {
    createOrders: CreateOrderWithConsumer[];
    orders: Order[];
  };
};

export const handler = async (
  event: ExtendCreateOrderWithIdEvent,
  context: Context,
  callback: Callback
): Promise<CreateOrderWithId[] | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const createOrders = z
      .array(CreateOrderWithConsumer)
      .parse(event.arguments?.createOrders);
    const orders = z.array(Order).parse(event.arguments?.orders);

    const ordersWithId = createOrders.map(
      (createOrder): CreateOrderWithId | null =>
        extendCreateOrderWithId(createOrder, orders)
    );

    return ordersWithId.filter(
      (createOrder): createOrder is CreateOrderWithId => Boolean(createOrder)
    );
  } catch (error) {
    console.error(
      'Extending CreateOrder with IDs failed with an error: ',
      error.message
    );

    callback(error, event);
  }
};

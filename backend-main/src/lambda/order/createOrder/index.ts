import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { getConversionForNewOrder } from '@utils/order-helpers';
import { CreateOrder, Order } from '../validators';
import { fromDBOrderToOrder } from '../mappers';
import { Consumer } from '../../consumer/validators';

export type CreateOrderEvent = {
  arguments?: {
    createOrder: CreateOrder;
    consumer?: Consumer | null;
  };
};

export const handler = async (
  event: CreateOrderEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Order | undefined> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const order = CreateOrder.parse(event?.arguments?.createOrder);

    let consumerId = null;

    if (event?.arguments?.consumer) {
      const consumer = Consumer.parse(event?.arguments?.consumer);
      consumerId = consumer.id;
    }

    const prisma = await getClient(prismaClient);

    const conversion =
      order.conversion ||
      (await getConversionForNewOrder(order, consumerId, prisma));

    const orderResult = await prisma.order.create({
      data: {
        remoteId: order.remoteId,
        posType: order.posType,
        storeId: order.storeId,
        price: order.price,
        createTime: order.createTime,
        currency: order.currency,
        conversion,
        ...(consumerId ? { consumerId } : {}),
      },
    });

    return fromDBOrderToOrder(orderResult);
  } catch (err) {
    console.log('Failed to create order: ', err.message);
    callback(err, event);
    return;
  }
};

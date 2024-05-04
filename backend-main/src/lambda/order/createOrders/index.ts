import { Context, Callback } from 'aws-lambda';
import { getClient, OrderConversion, PrismaClient } from '@utils/prisma';
import { getRelatedConsumers } from '@utils/order-helpers';
import { CreateOrderWithConsumer, Order } from '../validators';
import { z } from 'zod';
import { fromDBOrderToOrder } from '../mappers';

export type CreateOrdersEvent = {
  arguments: CreateOrderWithConsumer[];
};

export const handler = async (
  event: CreateOrdersEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Order[] | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const createOrders = z
      .array(CreateOrderWithConsumer)
      .parse(event.arguments);

    if (!createOrders.length) {
      return [];
    }

    const prisma = await getClient(prismaClient);

    const relatedConsumers = await getRelatedConsumers(createOrders, prisma);

    const orders = await prisma.$transaction(
      createOrders
        .filter((order) =>
          Boolean(
            relatedConsumers.find(
              // we don't need to save orders that don't have customers assigned
              ({ consumerRemoteId, posType }) =>
                consumerRemoteId === order.consumerRemoteId &&
                posType === order.posType
            )?.consumerId
          )
        )
        .map((order) =>
          prisma.order.create({
            data: {
              remoteId: order.remoteId,
              storeId: order.storeId,
              consumerId: relatedConsumers.find(
                ({ consumerRemoteId, posType }) =>
                  consumerRemoteId === order.consumerRemoteId &&
                  posType === order.posType
              )?.consumerId,
              posType: order.posType,
              price: order.price,
              currency: order.currency,
              createTime: order.createTime,
              // use provided conversion, or set is as organic on default. Create Orders is used usually on initial integration
              conversion: order.conversion || OrderConversion.organic,
            },
          })
        )
    );

    return orders.map((order) => fromDBOrderToOrder(order));
  } catch (err) {
    console.log('Failed to create orders: ', err.message);
    callback(err, event);
    return;
  }
};

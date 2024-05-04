import { PrismaClient, OrderConversion } from '@utils/prisma';
import { Order } from './types';

const getNewConversionForExistingOrder = async (
  order: Order,
  consumerId: string,
  prismaClient: PrismaClient
): Promise<OrderConversion> => {
  const previousOrdersOfConsumer = await prismaClient.order.count({
    where: {
      id: {
        not: order.id,
      },
      createTime: {
        lt: order.createTime,
      },
      consumerId,
    },
  });

  // if user has no orders in the system, order is organic as he was not affected by the Rulrr yet
  if (previousOrdersOfConsumer <= 0) {
    return OrderConversion.organic;
  }

  const previousOrdersOfConsumerForStore = await prismaClient.order.count({
    where: {
      id: {
        not: order.id,
      },
      createTime: {
        lt: order.createTime,
      },
      consumerId,
      storeId: order.storeId,
    },
  });

  // if user had some previous orders for this store, this order is returning. Else, it is new
  return previousOrdersOfConsumerForStore > 0
    ? OrderConversion.returning
    : OrderConversion.new;
};

export default getNewConversionForExistingOrder;

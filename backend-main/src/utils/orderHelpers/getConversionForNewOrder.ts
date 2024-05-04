import { PrismaClient, OrderConversion } from '@utils/prisma';
import { CreateOrder } from './types';

const getConversionForNewOrder = async (
  order: CreateOrder,
  consumerId: string | null | undefined,
  prismaClient: PrismaClient
): Promise<OrderConversion> => {
  if (!consumerId) {
    return OrderConversion.anonymous;
  }

  const previousOrdersOfConsumer = await prismaClient.order.count({
    where: {
      consumerId,
    },
  });

  // if user had no orders in the system, order is organic as he was not affected by the Rulrr yet
  if (previousOrdersOfConsumer <= 0) {
    return OrderConversion.organic;
  }

  const previousOrdersOfConsumerForStore = await prismaClient.order.count({
    where: {
      consumerId,
      storeId: order.storeId,
    },
  });

  // if user had some previous orders for this store, this order is returning. Else, it is new
  return previousOrdersOfConsumerForStore > 0
    ? OrderConversion.returning
    : OrderConversion.new;
};

export default getConversionForNewOrder;

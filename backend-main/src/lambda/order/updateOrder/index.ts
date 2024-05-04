import { Order, UpdateOrder } from '../validators';
import { Callback, Context } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { getNewConversionForExistingOrder } from '@utils/order-helpers';
import { fromDBOrderToOrder } from '../mappers';

type UpdateOrderEvent = {
  arguments?: {
    order?: Order;
    data?: UpdateOrder;
  };
};

export const handler = async (
  event: UpdateOrderEvent | undefined,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Order | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const order = Order.parse(event?.arguments?.order);
    const { consumerId } = UpdateOrder.parse(event?.arguments?.data);

    if (!consumerId) {
      throw new Error('Missing update data');
    }

    const prisma = await getClient(prismaClient);

    const conversion = await getNewConversionForExistingOrder(
      order,
      consumerId,
      prisma
    );

    const updateResult = await prisma.order.update({
      where: {
        id: order.id,
      },
      data: {
        consumerId,
        conversion,
      },
    });

    return fromDBOrderToOrder(updateResult);
  } catch (error) {
    console.log('Updating order failed with an error: ', error.message);
    callback(error, null);
  }
};

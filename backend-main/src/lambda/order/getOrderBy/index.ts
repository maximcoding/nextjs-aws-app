import { GetOrderBy, Order } from '../validators';
import { Callback, Context } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { fromDBOrderToOrder } from '../mappers';

type GetOrderByEvent = {
  arguments?: GetOrderBy;
};

export const handler = async (
  event: GetOrderByEvent | undefined,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Order | null | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const { storeId, remoteId } = GetOrderBy.parse(event?.arguments);

    if (!storeId && !remoteId) {
      throw new Error('Query parameters not provided - skipping');
    }

    const prisma = await getClient(prismaClient);

    const foundOrder = await prisma.order.findFirst({
      where: {
        ...(storeId ? { storeId } : {}),
        ...(remoteId ? { remoteId } : {}),
      },
    });

    if (!foundOrder) {
      console.log('Order not found');
      return null;
    }

    return fromDBOrderToOrder(foundOrder);
  } catch (error) {
    console.log('Getting order by failed with an error: ', error.message);
    callback(error, null);
  }
};

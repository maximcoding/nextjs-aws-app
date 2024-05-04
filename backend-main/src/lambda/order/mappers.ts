import { Order as DBOrder } from '@utils/prisma';
import { getUniqueDate } from '@utils/dynamo-db-client';
import { CreateOrder, Order, OrderPosData } from './validators';

export const fromDBOrderToOrder = (order: DBOrder): Order => ({
  id: order.id,
  remoteId: order.remoteId,
  storeId: order.storeId,
  consumerId: order.consumerId,
  posType: order.posType,
  price: order.price,
  conversion: order.conversion,
  createTime: order.createTime,
  createdAt: order.createdAt,
});

export const fromCreateOrderToOrderPosData = (
  order: CreateOrder,
  orderId: string,
  createdAt: Date
): OrderPosData => ({
  orderId,
  type: order.posType,
  data: order.posData,
  createdAt: getUniqueDate(createdAt),
});

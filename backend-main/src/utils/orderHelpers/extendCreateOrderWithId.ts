import { CreateOrderWithConsumer, Order, CreateOrderWithId } from './types';

export default (
  createOrder: CreateOrderWithConsumer,
  orders: Array<Order>
): CreateOrderWithId | null => {
  const relatedOrder = orders.find(
    ({ remoteId }) =>
      remoteId && createOrder.remoteId && remoteId === createOrder.remoteId
  );

  if (!relatedOrder) {
    return null;
  }

  return {
    id: relatedOrder.id,
    storeId: createOrder.storeId,
    consumerRemoteId: createOrder.consumerRemoteId,
    consumerId: relatedOrder.consumerId || undefined,
    remoteId: createOrder.remoteId,
    posData: createOrder.posData,
    posType: createOrder.posType,
    price: createOrder.price,
    currency: createOrder.currency,
    createTime: relatedOrder.createTime,
    conversion: relatedOrder.conversion,
  };
};

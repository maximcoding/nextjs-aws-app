import _chunk from 'lodash/chunk';
import { CloverClient, CloverOrder } from '@utils/clover-client';
import { PrismaClient, OrderConversion, Order as DBOrder } from '@utils/prisma';
import { DocumentClient, getUniqueDate } from '@utils/dynamo-db-client';
import {
  CreateOrderWithConsumer,
  getRelatedConsumers,
  extendCreateOrderWithId,
  CreateOrderWithId,
} from '@utils/order-helpers';
import { CLOVER_DEFAULT_LIMIT, CLOVER_INIT_OFFSET } from './consts';

// TODO: Make it more common to avoid duplication in createCustomers file
const getMerchantOrders = async (
  clover: CloverClient,
  merchantId: string,
  longLivedAccessToken: string
): Promise<Array<CloverOrder>> => {
  let aggregatedData = [] as Array<CloverOrder>;

  const fetchOrders = async (limit: number, offset: number) => {
    const orders = await clover.getOrders(
      merchantId,
      longLivedAccessToken,
      limit,
      offset
    );

    if (!orders?.data?.elements?.length) {
      return;
    }

    aggregatedData = [...aggregatedData, ...orders.data.elements];

    const { offset: newOffset } = orders;

    await fetchOrders(limit, newOffset);
  };

  await fetchOrders(CLOVER_DEFAULT_LIMIT, CLOVER_INIT_OFFSET);

  return aggregatedData;
};

const fromCloverOrderToCreateOrder = (
  order: CloverOrder,
  storeId: string,
  storeCurrency: string
): CreateOrderWithConsumer => {
  const consumerRemoteId = order.customers?.elements[0]?.id || null;

  let orderCreateTime: Date;

  try {
    orderCreateTime = order.createdTime
      ? new Date(order.createdTime)
      : new Date();
  } catch {
    orderCreateTime = new Date();
  }

  return {
    remoteId: order.id,
    storeId,
    posType: 'clover',
    posData: order,
    price: order.total?.toString() || '0',
    currency: order.currency || storeCurrency,
    createTime: orderCreateTime,
    consumerRemoteId: consumerRemoteId,
  };
};

const getOrdersPosData = (
  ordersResult: Array<DBOrder | null>,
  createOrders: Array<CreateOrderWithConsumer>
): Array<{
  orderId: string;
  type: string;
  data: unknown;
  createdAt: string;
}> => {
  const dbOrders = ordersResult.filter((order): order is DBOrder =>
    Boolean(order)
  );

  console.log('dbOrders: ', JSON.stringify(dbOrders));

  const createOrdersWithId = createOrders.map((createOrder) =>
    extendCreateOrderWithId(createOrder, dbOrders)
  );

  console.log('createOrdersWithId: ', JSON.stringify(createOrdersWithId));

  return createOrdersWithId
    .filter((order): order is CreateOrderWithId => Boolean(order))
    .map((order) => ({
      orderId: order.id,
      type: 'clover',
      data: order.posData,
      createdAt: getUniqueDate(new Date()),
    }));
};

export default async ({
  clover,
  prisma,
  dynamoDB,
  dynamoDBOrderPosTable,
  merchantId,
  longLivedAccessToken,
  storeId,
  storeCurrency,
}: {
  clover: CloverClient;
  prisma: PrismaClient;
  dynamoDB: DocumentClient;
  dynamoDBOrderPosTable: string;
  merchantId: string;
  longLivedAccessToken: string;
  storeId: string;
  storeCurrency: string;
}) => {
  const orders = await getMerchantOrders(
    clover,
    merchantId,
    longLivedAccessToken
  );

  console.log('Orders: ', JSON.stringify(orders));

  if (!orders.length) {
    throw new Error('Not orders to process');
  }

  const createOrders: Array<CreateOrderWithConsumer> = orders.map((order) =>
    fromCloverOrderToCreateOrder(order, storeId, storeCurrency)
  );

  console.log('createOrders: ', JSON.stringify(createOrders));

  const relatedConsumers = await getRelatedConsumers(createOrders, prisma);

  const ordersResult = await prisma.$transaction(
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

  const ordersPosData = getOrdersPosData(ordersResult, createOrders);

  /*
    Single DynamoDB request accepts up to 25 items with total size of 14MB. So I've split the orders to groups of 20 (just to be safe)
    src: https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_BatchWriteItem.html
  */
  const ordersPosDataChunks = _chunk(ordersPosData, 20);

  await Promise.all(
    ordersPosDataChunks.map(
      (chunk) =>
        new Promise((res, rej) => {
          dynamoDB.batchWrite(
            {
              RequestItems: {
                [dynamoDBOrderPosTable]: chunk.map((data) => ({
                  PutRequest: {
                    Item: data,
                  },
                })),
              },
            },
            // Why callback, not .promise()? Seems like promise() is bugged in version 2 and resolves too soon
            (err, data) => {
              if (err) {
                rej(err);
              }
              res(data);
            }
          );
        })
    )
  );
};

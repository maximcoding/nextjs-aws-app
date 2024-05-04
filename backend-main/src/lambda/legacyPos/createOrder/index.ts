import { Callback, Context } from 'aws-lambda';
import { ZodError } from 'zod';
import { PrismaClient, getClient as getPrismaClient } from '@utils/prisma';
import {
  getConversionForNewOrder,
  getNewConversionForExistingOrder,
} from '@utils/order-helpers';
import {
  DocumentClient,
  getClient as getDocumentClient,
  getUniqueDate,
} from '@utils/dynamo-db-client';
import {
  CreateOrderQueryParams,
  CreateOrderQueryParamsSchema,
  CreateOrderSchema,
} from '../validators';
import { StoreLocation } from '../../store/validators';
import { OrderPosData } from '../../order/validators';
import createConsumer from './createConsumer';

type CreateOrderEvent = {
  body?: string;
  queryStringParameters?: CreateOrderQueryParams;
};

const CONSUMER_TABLE_NAME = process.env.CONSUMER_TABLE_NAME;
const ORDER_TABLE_NAME = process.env.ORDER_TABLE_NAME;

export const handler = async (
  event: CreateOrderEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient,
  documentClient?: DocumentClient
) => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { access_token: accessToken } = CreateOrderQueryParamsSchema.parse(
      event.queryStringParameters
    );
    const {
      orderId: orderRemoteId,
      orderPrice,
      orderCurrency,
      customerPhoneNumber,
      customerEmail,
      customerFirstName,
      customerLastName,
      createdAt,
      updatedAt,
      orderDetails,
    } = CreateOrderSchema.parse(JSON.parse(event.body || '{}'));

    const prisma = await getPrismaClient(prismaClient);

    const store = await prisma.store.findFirst({
      where: {
        pos: {
          is: {
            posData: {
              is: {
                accessToken,
              },
            },
          },
        },
      },
    });

    if (!store) {
      return {
        statusCode: 403,
        body: JSON.stringify({ message: 'Invalid access token' }),
      };
    }

    const posType = store.pos?.type;

    if (!posType) {
      throw new Error('Missing POS type in store');
    }

    const docClient = getDocumentClient(documentClient);

    const storeAddress = StoreLocation.parse(store.address);

    const consumer = await createConsumer({
      customerPhoneNumber,
      customerEmail,
      customerFirstName,
      customerLastName,
      storeAddress,
      posType,
      consumerTableName: CONSUMER_TABLE_NAME,
      docClient,
      prisma,
    });

    const existingOrder = await prisma.order.findFirst({
      where: {
        storeId: store.id,
        remoteId: orderRemoteId,
      },
    });

    if (existingOrder && consumer) {
      console.log('Existing order found and consumer present - updating order');

      const conversion = await getNewConversionForExistingOrder(
        existingOrder,
        consumer.id,
        prisma
      );

      console.log('Updating order with a new conversion = ', conversion);

      await prisma.order.update({
        where: {
          id: existingOrder.id,
        },
        data: {
          consumerId: consumer.id,
          conversion,
        },
      });
    } else {
      console.log('Existing order not found - creating a new one');

      const createOrderData = {
        storeId: store.id,
        posType,
        price: orderPrice,
        currency: orderCurrency,
        createTime: createdAt,
        // We don't have anything to pass here
        posData: {},
      };

      const conversion = await getConversionForNewOrder(
        createOrderData,
        consumer?.id,
        prisma
      );

      const newOrder = await prisma.order.create({
        data: {
          remoteId: orderRemoteId,
          posType: createOrderData.posType,
          storeId: createOrderData.storeId,
          price: orderPrice,
          currency: orderCurrency,
          createTime: createdAt,
          conversion,
          ...(consumer ? { consumerId: consumer.id } : {}),
        },
      });

      console.log('A new order created: ', JSON.stringify(newOrder));

      if (!ORDER_TABLE_NAME) {
        console.warn('Missing Order DynamoDB table - skipping saving');
      } else {
        const orderPosData: OrderPosData = {
          orderId: newOrder.id,
          type: posType,
          data: {
            remoteId: orderRemoteId,
            storeId: createOrderData.storeId,
            price: orderPrice,
            orderDetails,
            updatedAt,
          },
          createdAt: getUniqueDate(new Date()),
        };

        await new Promise((res, rej) => {
          docClient.put(
            {
              TableName: ORDER_TABLE_NAME,
              Item: orderPosData,
            },
            // Why callback, not .promise()? Seems like promise() is bugged in version 2 and resolves too soon
            (err, data) => {
              if (err) {
                rej(err);
              }
              res(data);
            }
          );
        });
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch (error) {
    console.error(
      'Creating Legacy POS order failed with an error: ',
      error.message
    );

    if (error instanceof ZodError) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: 'Invalid or missing parameters | body',
        }),
      };
    }

    return {
      statusCode: 500,
      body: JSON.stringify({ success: false }),
    };
  }
};

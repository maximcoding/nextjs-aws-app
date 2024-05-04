import getCloverClient from '@utils/clover-client';
import { getClient as getPrismaClient } from '@utils/prisma';
import { getClient as getDynamoDBClient } from '@utils/dynamo-db-client';
import getProps from './getProps';
import getStore from './getStore';
import createConsumers from './createConsumers';
import createOrders from './createOrders';

const executeGetCloverData = async () => {
  try {
    const {
      cloverAppId,
      cloverAppSecret,
      cloverApiUrl,
      merchantId,
      storeId,
      dynamoDBConsumerPosTable,
      dynamoDBOrderPosTable,
    } = getProps();

    const prisma = await getPrismaClient();

    const dynamoDB = getDynamoDBClient();

    const clover = getCloverClient({
      appId: cloverAppId,
      appSecret: cloverAppSecret,
      apiUrl: cloverApiUrl,
    });

    const { longLivedAccessToken, address, currency } = await getStore(
      prisma,
      storeId
    );

    await createConsumers({
      clover,
      prisma,
      dynamoDB,
      dynamoDBConsumerPosTable,
      merchantId,
      longLivedAccessToken,
      address,
    });

    await createOrders({
      clover,
      prisma,
      dynamoDB,
      dynamoDBOrderPosTable,
      merchantId,
      longLivedAccessToken,
      storeId,
      storeCurrency: currency,
    });
  } catch (error) {
    console.log(
      'Execution of get clover data failed with an error: ',
      error.message
    );
  }
};

executeGetCloverData();

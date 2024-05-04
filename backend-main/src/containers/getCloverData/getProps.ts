import { GetCloverDataProps } from './types';

const SANDBOX_API_URL = 'https://sandbox.dev.clover.com';
const PROD_US_API_URL = 'https://www.clover.com';
const PROD_EU_API_URL = 'https://eu.clover.com/';

export default (): GetCloverDataProps => {
  const cloverAppId = process.env.CLOVER_APP_ID;
  const cloverAppSecret = process.env.CLOVER_APP_SECRET;
  const cloverEnv = process.env.CLOVER_ENV;

  if (!cloverAppId || !cloverAppSecret || !cloverEnv) {
    throw new Error('Missing Clover params');
  }

  const cloverApiUrl = {
    'prod-us': PROD_US_API_URL,
    'prod-eu': PROD_EU_API_URL,
    sandbox: SANDBOX_API_URL,
  }[cloverEnv] as string;

  const dynamoDBConsumerPosTable = process.env.DYNAMO_DB_CONSUMER_POS_TABLE;
  const dynamoDBOrderPosTable = process.env.DYNAMO_DN_ORDER_POS_TABLE;

  if (!dynamoDBConsumerPosTable || !dynamoDBOrderPosTable) {
    throw new Error('Missing DynamoDB params');
  }

  const { merchantId, storeId } = process.env;

  if (!merchantId || !storeId) {
    throw new Error(
      `Missing merchant ID (${merchantId}) or store ID (${storeId})`
    );
  }

  return {
    cloverAppId,
    cloverAppSecret,
    cloverApiUrl,
    merchantId,
    storeId,
    dynamoDBConsumerPosTable,
    dynamoDBOrderPosTable,
  };
};

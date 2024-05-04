import { Address } from '@utils/prisma';

export type GetCloverDataProps = {
  cloverAppId: string;
  cloverAppSecret: string;
  cloverApiUrl: string;
  merchantId: string;
  storeId: string;
  dynamoDBConsumerPosTable: string;
  dynamoDBOrderPosTable: string;
};

export type StoreData = {
  longLivedAccessToken: string;
  address: Address;
  currency: string;
};

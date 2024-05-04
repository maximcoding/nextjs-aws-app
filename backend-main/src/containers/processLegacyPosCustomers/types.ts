import { PrismaClient, PrismaTransaction } from '@utils/prisma';
import { DocumentClient } from '@utils/dynamo-db-client';
import { Address } from '@utils/consumer-helpers';

export type ProcessLegacyPosCustomersProps = {
  fileKey: string;
  dynamoDBConsumerPosTable: string;
};

export type ProcessCustomerProps = {
  customer: Record<string, unknown>;
  storeId: string;
  storeCurrency: string;
  address: Address;
  posType: string;
  tx: PrismaTransaction;
  documentClient: DocumentClient;
  consumerTableName: string;
};

export type GetStoreDataProps = {
  storeId: string;
  prisma: PrismaClient;
};

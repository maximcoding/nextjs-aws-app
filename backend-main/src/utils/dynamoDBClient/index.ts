import { DynamoDB } from 'aws-sdk';
import { format } from 'date-fns';
export { DocumentClient } from 'aws-sdk/clients/dynamodb';

let _client: DynamoDB.DocumentClient;

export const getClient = (
  client?: DynamoDB.DocumentClient
): DynamoDB.DocumentClient => {
  if (client) {
    return client;
  }

  if (!_client) {
    _client = new DynamoDB.DocumentClient();
  }

  return _client;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const _setupTable = async (_: { tableName: TableName }) =>
  console.error('Noop! For tests only!');

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const _setupTables = async (_: { tableName: TableName }) =>
  console.error('Noop! For tests only!');

/*
  Workaround?
  Date is one of the keys we are using to separate enitites from eachother.
  To make sure they are unique, we are adding a randomized 10 digits salt at the end of the date
*/
export const getUniqueDate = (date: Date): string =>
  `${format(date, 'yyyy-MM-dd HH:mm:ss.SSS')}${Math.floor(
    Math.random() * 10000000000
  )}`;

export type TableName =
  | 'ConsumerPosDataV2'
  | 'OrderPosDataV2'
  | 'CampaignStatisticsV3';

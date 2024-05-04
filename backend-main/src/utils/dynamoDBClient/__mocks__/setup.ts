import { config, DynamoDB } from 'aws-sdk';
import { BillingMode } from 'aws-cdk-lib/aws-dynamodb';
import { TableName } from '..';

const configUpdate: { [key: string]: string } = {
  region: 'local',
  endpoint: 'http://localhost:8000',
};

config.update(configUpdate);

export const setupTable = async ({ tableName }: { tableName: TableName }) => {
  const dynamoDb = new DynamoDB();
  const tables = await dynamoDb.listTables().promise();

  if (tables.TableNames?.find((name) => name === tableName)) {
    return Promise.resolve();
  }

  return new Promise((res, rej) => {
    dynamoDb.createTable(TableSettings[tableName], (err, data) => {
      if (err) {
        rej(err);
      }
      res(data);
    });
  });
};

export const setupTables = async () => {
  return Promise.all(
    (
      [
        'ConsumerPosDataV2',
        'OrderPosDataV2',
        'CampaignStatisticsV3',
      ] as TableName[]
    ).map((tableName) => {
      return setupTable({ tableName });
    })
  );
};

const TableSettings = {
  ConsumerPosDataV2: {
    TableName: 'ConsumerPosDataV2',
    AttributeDefinitions: [
      {
        AttributeName: 'consumerId',
        AttributeType: 'S',
      },
      {
        AttributeName: 'createdAt',
        AttributeType: 'S',
      },
    ],
    KeySchema: [
      { AttributeName: 'consumerId', KeyType: 'HASH' },
      { AttributeName: 'createdAt', KeyType: 'RANGE' },
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST,
  },
  OrderPosDataV2: {
    TableName: 'OrderPosDataV2',
    AttributeDefinitions: [
      {
        AttributeName: 'orderId',
        AttributeType: 'S',
      },
      {
        AttributeName: 'createdAt',
        AttributeType: 'S',
      },
    ],
    KeySchema: [
      { AttributeName: 'orderId', KeyType: 'HASH' },
      { AttributeName: 'createdAt', KeyType: 'RANGE' },
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST,
  },
  CampaignStatisticsV3: {
    TableName: 'CampaignStatisticsV3',
    AttributeDefinitions: [
      {
        AttributeName: 'adSetId',
        AttributeType: 'S',
      },
      {
        AttributeName: 'createdForDay',
        AttributeType: 'S',
      },
    ],
    KeySchema: [
      { AttributeName: 'adSetId', KeyType: 'HASH' },
      { AttributeName: 'createdForDay', KeyType: 'RANGE' },
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST,
  },
};

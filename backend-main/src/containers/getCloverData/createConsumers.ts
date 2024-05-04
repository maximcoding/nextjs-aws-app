import _chunk from 'lodash/chunk';
import { CloverClient, CloverCustomer } from '@utils/clover-client';
import {
  CreateConsumer,
  createUnspecifiedConsumer,
  upsertConsumer,
  extendCreateConsumerWithId,
  CreateConsumerWithId,
} from '@utils/consumer-helpers';
import { Address, Consumer as DBConsumer, PrismaClient } from '@utils/prisma';
import { DocumentClient, getUniqueDate } from '@utils/dynamo-db-client';
import { CLOVER_DEFAULT_LIMIT, CLOVER_INIT_OFFSET } from './consts';

const getMerchantCustomers = async (
  clover: CloverClient,
  merchantId: string,
  longLivedAccessToken: string
): Promise<Array<CloverCustomer>> => {
  let aggregatedData = [] as Array<CloverCustomer>;

  const fetchCustomers = async (limit: number, offset: number) => {
    const customers = await clover.getCustomers(
      merchantId,
      longLivedAccessToken,
      limit,
      offset
    );

    if (!customers?.data?.elements?.length) {
      return;
    }

    aggregatedData = [...aggregatedData, ...customers.data.elements];

    const { offset: newOffset } = customers;

    await fetchCustomers(limit, newOffset);
  };

  await fetchCustomers(CLOVER_DEFAULT_LIMIT, CLOVER_INIT_OFFSET);

  return aggregatedData;
};

const fromCloverCustomerToCreateConsumer = (
  customer: CloverCustomer
): CreateConsumer => {
  const primaryEmail =
    customer.emailAddresses.elements.length > 1
      ? customer.emailAddresses.elements.find((email) => email.primaryEmail)
          ?.emailAddress || customer.emailAddresses.elements[0].emailAddress
      : customer.emailAddresses.elements[0]?.emailAddress;

  return {
    phoneNumber: customer.phoneNumbers.elements[0]?.phoneNumber || undefined,
    email: primaryEmail || undefined,
    posType: 'clover',
    posData: customer,
    remoteId: customer.id,
    firstName: customer.firstName || undefined,
    lastName: customer.lastName || undefined,
    importData: [
      {
        posType: 'clover',
        remoteId: customer.id,
      },
    ],
  };
};

const getConsumersPosData = (
  consumersResult: Array<DBConsumer | null>,
  createConsumers: Array<CreateConsumer>
): Array<{
  consumerId: string;
  type: string;
  data: unknown;
  createdAt: string;
}> => {
  const dbConsumers = consumersResult.filter(
    (consumer): consumer is DBConsumer => Boolean(consumer)
  );

  console.log('dbConsumers: ', JSON.stringify(dbConsumers));

  const createConsumersWithIds = dbConsumers.map((dbConsumer) =>
    extendCreateConsumerWithId(dbConsumer, createConsumers)
  );

  console.log(
    'createConsumersWithIds: ',
    JSON.stringify(createConsumersWithIds)
  );

  return createConsumersWithIds
    .filter((consumer): consumer is CreateConsumerWithId => Boolean(consumer))
    .map((consumer) => ({
      consumerId: consumer.id,
      type: 'clover',
      data: consumer.posData,
      createdAt: getUniqueDate(new Date()),
    }));
};

export default async ({
  clover,
  prisma,
  dynamoDB,
  dynamoDBConsumerPosTable,
  merchantId,
  longLivedAccessToken,
  address,
}: {
  clover: CloverClient;
  prisma: PrismaClient;
  dynamoDB: DocumentClient;
  dynamoDBConsumerPosTable: string;
  merchantId: string;
  longLivedAccessToken: string;
  address: Address;
}) => {
  const customers = await getMerchantCustomers(
    clover,
    merchantId,
    longLivedAccessToken
  );

  console.log('Customers: ', JSON.stringify(customers));

  if (!customers.length) {
    throw new Error('No customers to process');
  }

  const createConsumers: Array<CreateConsumer> = customers.map(
    fromCloverCustomerToCreateConsumer
  );

  console.log('CreateConsumers: ', JSON.stringify(createConsumers));

  const consumersResult: Array<DBConsumer | null> = await prisma.$transaction(
    async (tx) => {
      return Promise.all(
        createConsumers.map(async (consumer) => {
          if (!consumer.email && !consumer.phoneNumber) {
            return createUnspecifiedConsumer(consumer, address, tx);
          }

          return upsertConsumer(consumer, address, tx);
        })
      );
    }
  );

  const consumersPosData = getConsumersPosData(
    consumersResult,
    createConsumers
  );

  /*
    Single DynamoDB request accepts up to 25 items with total size of 14MB. So I've split the consumers to groups of 20 (just to be safe)
    src: https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_BatchWriteItem.html
  */
  const consumersPosDataChunks = _chunk(consumersPosData, 20);

  await Promise.all(
    consumersPosDataChunks.map(
      (dataChunk) =>
        new Promise((res, rej) => {
          dynamoDB.batchWrite(
            {
              RequestItems: {
                [dynamoDBConsumerPosTable]: dataChunk.map((data) => ({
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

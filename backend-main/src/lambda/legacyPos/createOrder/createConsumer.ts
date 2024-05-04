import {
  CreateConsumer,
  createUnspecifiedConsumer,
  upsertConsumer,
} from '@utils/consumer-helpers';
import { PrismaClient } from '@utils/prisma';
import { DocumentClient, getUniqueDate } from '@utils/dynamo-db-client';
import { parsePhoneNumber } from '@utils/phone-number-utils';
import { StoreLocation } from '../../store/validators';
import { ConsumerPosData } from '../../consumer/validators';

type CreateConsumerProps = {
  customerPhoneNumber?: string;
  customerEmail?: string;
  customerFirstName?: string;
  customerLastName?: string;
  storeAddress: StoreLocation;
  posType: string;
  consumerTableName?: string;
  docClient: DocumentClient;
  prisma: PrismaClient;
};

const createConsumer = async ({
  customerPhoneNumber,
  customerEmail,
  customerLastName,
  customerFirstName,
  storeAddress,
  posType,
  consumerTableName,
  docClient,
  prisma,
}: CreateConsumerProps) => {
  if (
    !customerPhoneNumber &&
    !customerEmail &&
    !customerFirstName &&
    !customerLastName
  ) {
    console.log('No customer data present');

    return null;
  }

  console.log('Customer data present');

  const parsedPhoneNumber = parsePhoneNumber(
    customerPhoneNumber,
    storeAddress.country
  );

  const createConsumerData: CreateConsumer = {
    email: customerEmail,
    ...(parsedPhoneNumber ? { phoneNumber: parsedPhoneNumber } : {}),
    firstName: customerFirstName,
    lastName: customerLastName,
    posData: null,
  };

  let consumer;

  if (!parsedPhoneNumber && !customerEmail) {
    console.log('Creating unspecified consumer');

    consumer = await createUnspecifiedConsumer(
      createConsumerData,
      storeAddress,
      prisma
    );
  } else {
    consumer = await upsertConsumer(createConsumerData, storeAddress, prisma);
  }

  if (!consumer) {
    console.log('No consumer was created');

    return null;
  }

  if (!consumerTableName) {
    console.warn('Missing Consumer DynamoDB table - skipping saving');
  } else {
    const consumerPosData: ConsumerPosData = {
      consumerId: consumer.id,
      type: posType,
      data: {
        email: customerEmail,
        phoneNumber: parsedPhoneNumber,
        firstName: customerFirstName,
        lastName: customerLastName,
      },
      createdAt: getUniqueDate(new Date()),
    };

    await new Promise((res, rej) => {
      docClient.put(
        {
          TableName: consumerTableName,
          Item: consumerPosData,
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

  return consumer;
};

export default createConsumer;

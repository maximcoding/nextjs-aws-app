import {
  createUnspecifiedConsumer,
  CreateConsumer,
  upsertConsumer,
} from '@utils/consumer-helpers';
import { getUniqueDate } from '@utils/dynamo-db-client';
import { OrderConversion } from '@utils/prisma';
import { parsePhoneNumber } from '@utils/phone-number-utils';
import { ProcessCustomerProps } from './types';
import { CustomerSchema } from './validators';

const processCustomer = async ({
  customer,
  storeId,
  storeCurrency,
  posType,
  address,
  tx,
  documentClient,
  consumerTableName,
}: ProcessCustomerProps) => {
  try {
    const parsedCustomer = CustomerSchema.parse(customer);

    let consumer;

    const parsedPhoneNumber = parsePhoneNumber(
      parsedCustomer.customerPhoneNumber,
      address.country
    );

    const createConsumerData: CreateConsumer = {
      ...(parsedPhoneNumber ? { phoneNumber: parsedPhoneNumber } : {}),
      email: parsedCustomer.customerEmail,
      firstName: parsedCustomer.customerFirstName,
      lastName: parsedCustomer.customerLastName,
      posData: parsedCustomer,
      posType,
      importData: [
        {
          posType,
          remoteId: '-',
        },
      ],
    };

    if (!parsedPhoneNumber && !parsedCustomer.customerEmail) {
      consumer = await createUnspecifiedConsumer(
        createConsumerData,
        address,
        tx
      );
    } else {
      consumer = await upsertConsumer(createConsumerData, address, tx);
    }

    if (!consumer) {
      throw new Error('No consumer was created');
    }

    // Save customer in DynamoDB
    const consumerPosData = {
      consumerId: consumer.id,
      type: posType,
      createdAt: getUniqueDate(new Date()),
      data: parsedCustomer,
    };

    try {
      await new Promise((res, rej) => {
        documentClient.put(
          {
            TableName: consumerTableName,
            Item: consumerPosData,
          },
          (err, data) => {
            if (err) {
              rej(err);
            }
            res(data);
          }
        );
      });
    } catch (documentError) {
      console.error('Failed to save consumer in DynamoDB');
    }

    // Create dummy order to link customer with store
    const dummyOrder = await tx.order.create({
      data: {
        remoteId: 'dummy-order',
        posType,
        createTime: new Date(),
        consumerId: consumer.id,
        price: '0',
        currency: storeCurrency,
        conversion: OrderConversion.organic,
        storeId,
      },
    });

    if (!dummyOrder) {
      throw new Error(
        `Dummy order not created for customer with ID: ${customer.id}`
      );
    }
  } catch (error) {
    console.error('Failed to process customer: ', error.message);

    throw error;
  }
};

export default processCustomer;

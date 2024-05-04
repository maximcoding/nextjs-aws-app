import { Consumer as DBConsumer } from '@utils/prisma';
import { getUniqueDate } from '@utils/dynamo-db-client';
import { Consumer, ConsumerPosData, CreateConsumer } from './validators';

export const fromDBConsumerToConsumer = (consumer: DBConsumer): Consumer => {
  return {
    id: consumer.id,
    phoneNumber: consumer.phoneNumber,
    email: consumer.email,
    firstName: consumer.firstName,
    lastName: consumer.lastName,
    unspecified: consumer.unspecified,
    pastValues: consumer.pastValues,
    lastPurchaseAddress: consumer.lastPurchaseAddress,
    importData: consumer.importData,
  };
};

export const fromCreateConsumerToConsumerPosData = (
  consumer: CreateConsumer,
  consumerId: string,
  createdAt: Date
): ConsumerPosData => {
  return {
    consumerId,
    type: consumer.posType,
    data: consumer.posData,
    createdAt: getUniqueDate(createdAt),
  };
};

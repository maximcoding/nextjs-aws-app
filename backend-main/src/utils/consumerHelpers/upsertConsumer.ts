import { PrismaTransaction } from '@utils/prisma';
import { getValuesToUpdate } from './compareConsumer';
import { Address, CreateConsumer } from './types';

const upsertConsumer = async (
  consumer: CreateConsumer,
  address: Address,
  tx: PrismaTransaction
) => {
  let foundConsumerByPhoneNumber = null;
  let foundConsumerByEmail = null;

  if (consumer.phoneNumber) {
    foundConsumerByPhoneNumber = await tx.consumer.findFirst({
      where: {
        phoneNumber: consumer.phoneNumber,
      },
    });
  }

  if (consumer.email) {
    foundConsumerByEmail = await tx.consumer.findFirst({
      where: {
        email: consumer.email,
      },
    });
  }

  // if matching multiple consumers - use the first one found by phone number
  const foundConsumer = foundConsumerByPhoneNumber || foundConsumerByEmail;

  if (!foundConsumer) {
    return tx.consumer.create({
      data: {
        email: consumer.email,
        phoneNumber: consumer.phoneNumber,
        firstName: consumer.firstName,
        lastName: consumer.lastName,
        lastPurchaseAddress: address,
        unspecified: false,
        ...(consumer.importData
          ? {
              importData: {
                set: consumer.importData,
              },
            }
          : {}),
      },
    });
  }

  const { toUpdate, pastValuesToUpdate } = getValuesToUpdate(
    [
      'email',
      'phoneNumber',
      'firstName',
      'lastName',
      'lastPurchaseAddress',
      'importData',
    ],
    foundConsumer,
    {
      ...consumer,
      lastPurchaseAddress: address,
    }
  );

  if (Object.keys(toUpdate).length) {
    const dataToUpdate = {
      ...toUpdate,
      ...(Object.keys(pastValuesToUpdate).length
        ? {
            pastValues: {
              push: {
                ...pastValuesToUpdate,
              },
            },
          }
        : {}),
    };

    return tx.consumer.update({
      where: {
        id: foundConsumer.id,
      },
      data: dataToUpdate,
    });
  }

  return foundConsumer;
};

export default upsertConsumer;

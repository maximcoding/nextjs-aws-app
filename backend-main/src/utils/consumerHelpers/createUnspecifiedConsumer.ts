import { PrismaTransaction, Consumer } from '@utils/prisma';
import { getValuesToUpdate } from './compareConsumer';
import { Address, CreateConsumer } from './types';

const createUnspecifiedConsumer = async (
  consumer: CreateConsumer,
  address: Address,
  tx: PrismaTransaction
): Promise<Consumer | null> => {
  if (!consumer.firstName && !consumer.lastName) {
    return null;
  }

  const whereFilters = {
    ...(consumer.firstName
      ? { firstName: consumer.firstName }
      : { firstName: { isSet: false } }),
    ...(consumer.lastName
      ? { lastName: consumer.lastName }
      : { lastName: { isSet: false } }),
  };

  const foundConsumer = await tx.consumer.findFirst({
    where: {
      ...whereFilters,
      unspecified: true,
    },
  });

  if (!foundConsumer) {
    return tx.consumer.create({
      data: {
        unspecified: true,
        firstName: consumer.firstName,
        lastName: consumer.lastName,
        lastPurchaseAddress: address,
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
    ['lastPurchaseAddress', 'importData'],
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

export default createUnspecifiedConsumer;
